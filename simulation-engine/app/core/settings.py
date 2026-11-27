import os
from functools import lru_cache

from pydantic import BaseModel, ConfigDict, SecretStr

ENGINE_VERSION = "0.1.0"
SCHEMA_VERSION = "1.0"


class Settings(BaseModel):
    model_config = ConfigDict(frozen=True)

    token: SecretStr = SecretStr("")


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings(token=SecretStr(os.environ.get("NEXUS_ENGINE_TOKEN", "")))
