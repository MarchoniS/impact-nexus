# Application foundation

Milestone 4.1 delivers Laravel/Inertia/React with session authentication, owner-scoped organisations backed by PostgreSQL, and a private FastAPI readiness service.

## Start with Docker Compose

From the repository root, generate an ignored `.env.compose` using Python 3.12 or newer. The command requires a new file and preserves an existing one.

```powershell
@'
import base64
import secrets
from pathlib import Path

values = {
    "COMPOSE_APP_KEY": "base64:" + base64.b64encode(secrets.token_bytes(32)).decode(),
    "POSTGRES_ADMIN_PASSWORD": secrets.token_urlsafe(36),
    "NEXUS_DB_MIGRATOR_PASSWORD": secrets.token_urlsafe(36),
    "NEXUS_DB_APP_PASSWORD": secrets.token_urlsafe(36),
    "NEXUS_ENGINE_TOKEN": secrets.token_urlsafe(36),
    "NEXUS_HEALTH_ADMIN_IDS": "",
}
with Path(".env.compose").open("x", encoding="utf-8") as f:
    for name, value in values.items():
        f.write(f"{name}={value}\n")
'@ | python -
docker compose --env-file .env.compose config --quiet
docker compose --env-file .env.compose up --build -d
docker compose --env-file .env.compose ps --all
```

Open [ImpactNexus](http://127.0.0.1:8000), create an account, and create a workspace in **Organisations**. The web service waits for migrations and engine readiness. The migration service should exit with code 0. PostgreSQL and the engine use internal networks. Only the web port is published, on loopback. The application and engine images use pinned base digests. The stack is configured for local development.

`docker compose --env-file .env.compose down` stops the stack and retains data. The database role initializer runs when the volume is first created. Rotate credentials on a retained volume by altering each database role and updating its environment value together.

If another application uses port 8000, add `COMPOSE_HTTP_PORT=18450` to the ignored `.env.compose` and open the app on that port. Compose also uses the selected port in Laravel’s application URL. The [M8 release runbook](../07-deploy/LOCAL_RELEASE.md) covers a clean smoke test, backup and rollback.

## Start without Docker

1. Use PHP 8.4, Composer 2, Node 22, Python 3.12 or 3.13, and PostgreSQL 18. In an isolated development cluster, create `impact_nexus` and provision the two restricted login roles using the SQL in [the role initializer](../../docker/postgres/10-roles.sh). Set both role passwords through the initializer's process environment variables.
2. Run `composer install`. Copy `.env.example` to `.env` if needed, fill the local runtime database connection, and run `php artisan key:generate`.
3. In a separate shell, set the process variables `DB_USERNAME` and `DB_PASSWORD` to the migration credentials. Run `php artisan migrate` and close that shell. The web server uses the runtime credentials from `.env`.
4. In the web shell, run `npm ci` and `npm run build`. Wayfinder needs the selected PHP on PATH.
5. Start FastAPI as documented in the [engine instructions](../../simulation-engine/README.md). Configure the same `NEXUS_ENGINE_TOKEN` in the ignored Laravel environment and in the engine process.
6. Run `php artisan serve --host=127.0.0.1 --port=8000` and open [ImpactNexus](http://127.0.0.1:8000).

On the 4.1 workstation, the generated environment files already target the isolated PostgreSQL cluster on port 55432. If it is stopped, start that cluster using the local PostgreSQL binary. Select PHP 8.4 in each web shell.

```powershell
& 'C:/Program Files/PostgreSQL/18/bin/pg_ctl.exe' -D "$PWD/.local/foundation-db/data" -l "$PWD/.local/foundation-db/postgres.log" -o "-h 127.0.0.1 -p 55432" start
& ./.local/php84/Use-Php84.ps1
$node = Get-ChildItem .local/node22 -Directory | Select-Object -First 1
$env:Path = "$($node.FullName);$env:Path"
```

## Engine status and account settings

Register a trusted local operator. Set `NEXUS_HEALTH_ADMIN_IDS` to that account's numeric database ID in the Laravel or Compose environment and restart the web process or recreate its container. Use commas for multiple IDs. The gate defaults to deny. Owning an organisation grants tenant access only.

Open **Settings → Engine status** and use **Check again**. Laravel makes a fresh authenticated request and displays readiness only for a valid response. For a native server-side check, run:

```powershell
php artisan tinker --execute='echo json_encode(app(App\Services\Simulation\EngineClient::class)->health());'
```

Laravel and PostgreSQL use UTC for stored timestamps. The foundation screens display no timestamps. Screens that introduce dates should format UTC values in the browser's IANA timezone and identify the displayed zone. The local mail logger supports reset walkthroughs with synthetic users. Configure SMTP, a protected log sink and HTTPS in hosted environments. Production mode enforces secure session cookies.

## Run verification

Provision a separate local database and role named `impact_nexus_test`, with the dedicated role as its owner and an independent password. Revoke public access to this database. Copy `.env.testing.example` to `.env.testing`, fill its credentials, then run `php artisan key:generate --env=testing`. Tests require the testing environment, separate connection, exact test database and role, and loopback host. The test connection ignores the app database URL and credentials.

```powershell
npm ci
npm run build
npm run check
npm run types:check
composer test
```

Run Python tests using the [engine instructions](../../simulation-engine/README.md). The [verification record](../../evidence/sessions/008-milestone-4-1-foundation.md) records the observed browser, HTTP and platform outcomes.
