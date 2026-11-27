from fastapi import APIRouter, Depends, HTTPException, Request

from app.core.security import require_internal_token
from app.core.settings import ENGINE_VERSION, SCHEMA_VERSION
from app.schemas.health import HealthResponse

router = APIRouter(dependencies=[Depends(require_internal_token)])


@router.get("/health", response_model=HealthResponse)
def health(request: Request) -> HealthResponse:
    if (
        request.url.query
        or request.headers.get("transfer-encoding")
        or request.headers.get("content-length", "0") != "0"
    ):
        raise HTTPException(422)

    return HealthResponse(engine_version=ENGINE_VERSION, schema_versions=[SCHEMA_VERSION])
