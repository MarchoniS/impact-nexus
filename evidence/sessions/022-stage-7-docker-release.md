# Session 022 · Local Docker release verification

- **Date** · 1 December 2026
- **Interface** · Codex desktop on Windows
- **Developer direction** · “approved”, accepting `eee02cb` for local Docker verification. The developer also selected “Install Docker Desktop” when asked about the missing Docker engine.
- **Model and reasoning effort** · The runtime identifies the GPT‑6 family. The desktop variant and effort are pending developer confirmation. GPT‑6.2 Sol at High is recommended for cross-stack release verification, environment recovery and diagnostics.
- **Source** · Clean Git export of `2fb8c0d` in a separate local directory. The Compose project used fresh, ignored credentials and a new volume.

## Work and observed results

| Command or action | Observed outcome |
| --- | --- |
| `winget install --exact --id Docker.DockerDesktop` and `docker desktop start --detach` | Installed Docker Desktop 4.101.0 after developer approval. Docker Engine 29.10.1 and Compose 5.8.1 responded on the WSL 2 backend. |
| `docker compose config --quiet` and effective model inspection | Confirmed all four services. Before the change, setting an alternate port left web and the app URL on occupied port 8000. After the change, both the default 8000 and override 18450 resolved correctly, with web bound to 127.0.0.1. The database and engine networks remained internal. |
| `docker compose build --pull --no-cache` | First attempt stopped while resolving public images because the fresh shell could not find `docker-credential-desktop`. Prepending Docker Desktop’s `resources/bin` in the session resolved it. The clean retry built the PHP/Inertia/React application and FastAPI engine from locked inputs. |
| `docker compose up -d --no-build` and `docker compose ps --all` | Confirmed new database volume, healthy PostgreSQL and engine, successful one-shot migration and HTTP 200 from the web login. The only published service was web. [Compose receipt](../test-results/022-docker-smoke.json) |
| `node tests/browser/impact-studio.cjs` with the Docker URL and local axe module | Passed the synthetic school, shortage, causal evidence, recovery, saved history and mobile checks. A separate Edge probe also verified tenant isolation, CSRF enforcement, and local session cookie attributes. The Docker app and engine had no external AI settings. [Browser receipt](../test-results/022-docker-smoke.json) · [Docker demo screenshot](../screenshots/022-docker-recovery.png) |
| M6 benchmark harness adapted to the Compose target | The stretch-fixture generator ran inside the web container against its synthetic test workspace. The browser captured one first visit and 20 paced warm runs per fixture and matched every persisted result to the expected demand and shortage. Warm visible-result p95 was 305 ms standard and 939 ms stretch. [Benchmark receipt](../test-results/022-docker-benchmark.json) |
| `pg_dump -Fc`, `pg_restore -l`, `docker compose cp` and `pg_restore --exit-on-error` | Rehearsed backup and restore to a fresh volume. Table counts and the ordered simulation and recovery record contents matched the original. The restore container was stopped and its volume retained. The main release remained available. [Restore receipt](../test-results/022-docker-restore.json) |

## Outcome

The application built from the locked clean export and passed the local Docker release smoke. Both standard performance measurements met the provisional interaction budget on this host. The developer reviews M8 before M9. Production TLS, secure-cookie behavior, and rollback across application revisions remain outside the observed local results. [M8 checkpoint](../../docs/07-deploy/STAGE_REVIEW.md)
