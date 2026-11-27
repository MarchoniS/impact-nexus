from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.core.settings import SCHEMA_VERSION


class HealthResponse(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    status: Literal["ready"] = "ready"
    engine_version: str
    schema_versions: list[str]


class ErrorDetail(BaseModel):
    field: str
    reason: str
    entity_ids: list[UUID] = Field(default_factory=list)


class ErrorResponse(BaseModel):
    schema_version: str = SCHEMA_VERSION
    request_id: UUID
    code: str
    retryable: bool = False
    details: list[ErrorDetail] = Field(default_factory=list)
