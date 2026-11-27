import logging
from collections.abc import Awaitable, Callable
from uuid import uuid4

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse, Response
from starlette.exceptions import HTTPException

from app.api.health import router
from app.api.simulation import router as simulation_router
from app.core.settings import ENGINE_VERSION
from app.schemas.health import ErrorResponse

logger = logging.getLogger("uvicorn.error")
app = FastAPI(
    title="Nexus Engine",
    version=ENGINE_VERSION,
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)
app.include_router(router)
app.include_router(simulation_router)


def error_response(
    status_code: int, code: str, headers: dict[str, str] | None = None
) -> JSONResponse:
    result = ErrorResponse(request_id=uuid4(), code=code, retryable=status_code >= 500)
    logger.log(
        logging.ERROR if status_code >= 500 else logging.INFO,
        "Nexus Engine request ended code=%s request_id=%s",
        code,
        result.request_id,
    )
    return JSONResponse(
        status_code=status_code, content=result.model_dump(mode="json"), headers=headers
    )


@app.exception_handler(HTTPException)
async def http_error(_request: Request, exc: HTTPException) -> JSONResponse:
    code = {
        401: "unauthorised_service",
        404: "not_found",
        405: "method_not_allowed",
        422: "invalid_input",
        503: "unavailable",
    }.get(exc.status_code, "engine_failure")
    return error_response(exc.status_code, code, dict(exc.headers or {}))


@app.exception_handler(RequestValidationError)
async def invalid_request(_request: Request, _exc: RequestValidationError) -> JSONResponse:
    return error_response(422, "invalid_input")


@app.middleware("http")
async def redact_unexpected_errors(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    try:
        return await call_next(request)
    except Exception:
        return error_response(500, "engine_failure")
