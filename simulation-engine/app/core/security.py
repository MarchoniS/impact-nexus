import re
from hmac import compare_digest
from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.settings import Settings, get_settings

bearer = HTTPBearer(auto_error=False)
TOKEN_PATTERN = re.compile(r"[A-Za-z0-9._~-]{32,256}", re.ASCII)


def require_internal_token(
    credential: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> None:
    supplied = credential.credentials if credential else ""
    expected = settings.token.get_secret_value()

    if not (
        TOKEN_PATTERN.fullmatch(expected)
        and TOKEN_PATTERN.fullmatch(supplied)
        and compare_digest(expected, supplied)
    ):
        raise HTTPException(401, headers={"WWW-Authenticate": "Bearer"})
