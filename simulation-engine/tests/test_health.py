from collections.abc import Iterator
from uuid import UUID

import pytest
from fastapi.testclient import TestClient
from pydantic import SecretStr

from app.core.settings import ENGINE_VERSION, Settings, get_settings
from app.main import app

TOKEN = "test-only-engine-token-0000000000000"


@pytest.fixture
def client() -> Iterator[TestClient]:
    app.dependency_overrides[get_settings] = lambda: Settings(token=SecretStr(TOKEN))
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def test_health_reports_version_for_service_client(client: TestClient) -> None:
    response = client.get("/health", headers={"Authorization": f"Bearer {TOKEN}"})
    assert response.status_code == 200
    assert response.json() == {
        "status": "ready", "engine_version": ENGINE_VERSION, "schema_versions": ["1.0"]
    }
    assert TOKEN not in response.text


@pytest.mark.parametrize("authorization", [None, "Basic demo", "Bearer " + "x" * 40])
def test_health_rejects_unauthorised_requests(
    client: TestClient, authorization: str | None
) -> None:
    headers = {"Authorization": authorization} if authorization else {}
    response = client.get("/health", headers=headers)
    assert response.status_code == 401
    assert response.headers["www-authenticate"] == "Bearer"
    error = response.json()
    UUID(error.pop("request_id"))
    assert error == {
        "schema_version": "1.0", "code": "unauthorised_service", "retryable": False,
        "details": [],
    }


def test_missing_token_configuration_fails_closed(client: TestClient) -> None:
    app.dependency_overrides[get_settings] = lambda: Settings()
    assert client.get("/health", headers={"Authorization": f"Bearer {TOKEN}"}).status_code == 401


def test_no_public_schema_and_simulation_requires_post(client: TestClient) -> None:
    for path in ["/docs", "/openapi.json"]:
        assert client.get(path).status_code == 404
    assert client.get("/v1/simulate").status_code == 405


def test_health_rejects_input_outside_its_get_contract(client: TestClient) -> None:
    headers = {"Authorization": f"Bearer {TOKEN}"}
    for response in (
        client.get("/health?unexpected=1", headers=headers),
        client.request("GET", "/health", headers=headers, content="unexpected"),
    ):
        assert response.status_code == 422
        assert response.json()["code"] == "invalid_input"
