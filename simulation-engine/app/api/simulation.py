import json
from asyncio import timeout
from collections.abc import Callable
from threading import BoundedSemaphore
from time import monotonic
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse, Response
from pydantic import ValidationError
from starlette.concurrency import run_in_threadpool

from app.core.security import require_internal_token
from app.engine.graph import Budget, EngineError
from app.engine.recovery import recover
from app.engine.simulator import simulate, validate_graph
from app.schemas.health import ErrorDetail, ErrorResponse
from app.schemas.simulation import GraphRequest, GraphResult, RecoveryEvaluation, RecoveryRequest, SimRequest, SimResult, StrictModel

router = APIRouter(prefix="/v1", dependencies=[Depends(require_internal_token)])
compute_slot = BoundedSemaphore(1)
MAX_INPUT_BYTES = 1_048_576
MAX_OUTPUT_BYTES = 4_194_304


def unique_keys(pairs: list[tuple[str, object]]) -> dict[str, object]:
    result: dict[str, object] = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("duplicate JSON key")
        result[key] = value
    return result


def failure(status: int, code: str, request_id: UUID | None = None, detail: ErrorDetail | None = None) -> JSONResponse:
    payload = ErrorResponse(request_id=request_id or uuid4(), code=code, retryable=status == 429 or status >= 500,
                            details=[detail] if detail else [])
    return JSONResponse(status_code=status, content=payload.model_dump(mode="json"))


async def execute[Input: GraphRequest](request: Request, model: type[Input],
                                      operation: Callable[[Input, Budget], StrictModel]) -> Response:
    if request.headers.get("content-type", "").split(";", 1)[0].strip().lower() != "application/json":
        return failure(415, "unsupported_media_type")
    length = request.headers.get("content-length", "")
    if length and (not length.isascii() or not length.isdecimal() or len(length) > 7 or int(length) > MAX_INPUT_BYTES):
        return failure(413, "payload_too_large")
    if not compute_slot.acquire(blocking=False):
        return failure(429, "engine_busy")
    request_id = None
    accepted = monotonic()
    try:
        data = bytearray()
        try:
            async with timeout(3):
                async for chunk in request.stream():
                    if len(data) + len(chunk) > MAX_INPUT_BYTES:
                        return failure(413, "payload_too_large")
                    data.extend(chunk)
        except TimeoutError:
            return failure(408, "request_timeout")
        try:
            raw = bytes(data)
            json.loads(raw.decode("utf-8"), object_pairs_hook=unique_keys)
        except (UnicodeError, ValueError, RecursionError):
            return failure(400, "invalid_json")
        try:
            parsed = model.model_validate_json(raw)
            request_id = UUID(parsed.request_id)
            result = await run_in_threadpool(operation, parsed, Budget(accepted + parsed.budget_ms / 1000))
        except ValidationError:
            return failure(422, "invalid_input", request_id)
        payload = result.model_dump_json().encode("utf-8")
        if len(payload) > MAX_OUTPUT_BYTES:
            return failure(422, "result_too_large", request_id)
        return Response(payload, media_type="application/json")
    except EngineError as exc:
        status = {"deadline_exceeded": 504, "version_mismatch": 409}.get(exc.code, 422)
        return failure(status, exc.code, request_id, ErrorDetail(field=exc.field, reason=exc.reason,
                                                                 entity_ids=[UUID(id_) for id_ in exc.ids]))
    finally:
        compute_slot.release()


@router.post("/validate-graph", response_model=GraphResult)
async def validation_endpoint(request: Request) -> Response:
    return await execute(request, GraphRequest, validate_graph)


@router.post("/simulate", response_model=SimResult)
async def simulate_endpoint(request: Request) -> Response:
    return await execute(request, SimRequest, simulate)


@router.post("/recovery/evaluate", response_model=RecoveryEvaluation)
async def recovery_endpoint(request: Request) -> Response:
    return await execute(request, RecoveryRequest, recover)
