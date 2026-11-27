# Nexus Engine

Nexus Engine is ImpactNexus's private FastAPI service. It implements authenticated readiness, graph validation and deterministic simulation on immutable snapshots. Laravel owns access, run history and result persistence. See the [Milestone 4.3 implementation](../docs/04-build/NEXUS_ENGINE_IMPLEMENTATION.md).

## Run locally on Windows

From the repository root, copy this service's `.env.example` to `.env` and set a random URL-safe token of at least 32 characters. Put the same token in Laravel's ignored `.env`.

```powershell
cd simulation-engine
python -m venv .venv
& ./.venv/Scripts/python.exe -m pip install -r requirements.lock
$env:NEXUS_ENGINE_TOKEN = (Get-Content .env | Where-Object { $_ -like 'NEXUS_ENGINE_TOKEN=*' }) -replace '^NEXUS_ENGINE_TOKEN=', ''
& ./.venv/Scripts/python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8001 --no-access-log
```

On the 4.1 workstation, use `../.local/engine-venv/Scripts/python.exe` to reuse the verification environment. On POSIX use the virtual environment's `bin/python` and export the credential in the launcher process.

```powershell
Invoke-RestMethod http://127.0.0.1:8001/health -Headers @{Authorization = "Bearer $env:NEXUS_ENGINE_TOKEN"}
```

Expected fields are `status` = `ready`, `engine_version` = `0.1.0` and `schema_versions` = `["1.0"]`. Missing or invalid credentials produce HTTP 401 with the `unauthorised_service` error. Health accepts a GET without a query or body. The private service disables OpenAPI and interactive docs.

## Run tests

```powershell
& ./.venv/Scripts/python.exe -m pip install -r requirements-test.lock
& ./.venv/Scripts/python.exe -m pytest -q
```

The container runs as a non-root user and installs the runtime lockfile only. Compose puts Laravel and the engine on a dedicated internal network. Across hosts, use an approved encrypted private transport.
