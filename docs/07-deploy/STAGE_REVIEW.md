# Stage 7 — Deploy · Milestone M8

**1 December 2026 · Local Docker verification.** The developer approved release candidate `eee02cb` and the Docker Desktop installation. The clean container build used a Git export of `2fb8c0d`. [M7 decision](../06-review/STAGE_REVIEW.md) · [Local release runbook](LOCAL_RELEASE.md)

**M8 passed — ready for human approval.** The local Docker release can be built from a clean checkout, run the keyless demo and preserve data across restarts. The supplemental review verified both containerized suites, engine authentication, mobile access to the Backup server through the structured list, and the persistence checks requested in the detailed M8 brief. [Supplemental evidence](../../evidence/sessions/024-m8-release-readiness.md)

| Approved criterion | Result |
| --- | --- |
| Locked build and clean startup · AC-NFR-REL-001 / T15 | Passed. Clean Git export, pinned base images, locked Composer/npm/Python installs, compiled assets, fresh PostgreSQL volume, healthy services and exit 0 from the migrator. |
| Local demo and regression · T04 / T09 / T10 / T15 | Passed. Both synthetic scenarios and both recoveries matched expected results. Saved state survived restart and repeat migration. The Laravel and Python test counts matched M7. |
| Deployment security and recovery | Passed for the loopback demo. Internal service isolation and authentication, a separate-volume restore, and effective runtime settings were exercised. Public deployment prerequisites remain open below. |

## Container architecture

Compose publishes Laravel and its compiled Inertia/React UI on loopback. Laravel connects to the named-volume PostgreSQL service on the internal database network and calls the authenticated FastAPI service on a separate internal engine network. The migration service runs once with its own credentials. PostgreSQL and the engine have no published host ports. [Compose configuration](../../compose.yaml) · [Architecture](../03-design/ARCHITECTURE.md)

## Clean build and demo

Docker Desktop 4.101.0 ran Linux containers on WSL 2 with Docker Engine 29.10.1 and Compose 5.8.1. Compose built the pinned images without build cache and initialised a new PostgreSQL volume. PostgreSQL and the private FastAPI engine became healthy, the migrator exited with code 0, and the Laravel login returned HTTP 200. Port 8000 was occupied on the workstation, so the release published web on loopback port 18450 and used the same port in Laravel’s application URL. [Local Docker application](http://127.0.0.1:18450/login) · [Compose and browser receipt](../../evidence/test-results/022-docker-smoke.json)

The Edge smoke loaded the 41-node synthetic school, ran the teacher shortage, reopened it from history, and verified both persisted recovery evaluations. Baseline allocation was 32 of 32. The shortage left three periods uncovered. Reserving Birch for Science cost ₹20 and shifted one uncovered period from Science to Mathematics. Activating Spruce cost ₹150 and restored all three periods. The browser also checked the causal evidence and mobile comparison. [Docker demo screenshot](../../evidence/screenshots/022-docker-recovery.png)

The database and simulation engine had no host port publishing. The engine container had no database credentials and neither the web nor engine container had OpenAI settings. A second synthetic account received HTTP 404 for the first account’s simulation page. A POST without a CSRF token received 419, and the HTTP session cookie used `HttpOnly` and `SameSite=Lax`. Hosted TLS and secure-cookie behavior require verification on a separately approved target. [Security results](../../evidence/test-results/022-docker-smoke.json)

## Supplemental container regression and persistence

The additional Compose project used the same reviewed source export and a fresh volume on port 18454. The browser confirmed 32 baseline periods, 29 allocated during the outage, ₹20 for the Birch reservation with one displaced shortage, and ₹150 for Spruce with three net recovered periods. After renaming Alder in the live graph, the saved shortage still showed the original snapshot label. In the infrastructure scenario, Primary server was unavailable, Backup server remained running, the `ANY` dependency stayed satisfied and School portal stayed running. A separate run with both providers unavailable showed the portal unavailable. [Extended Edge receipt](../../evidence/test-results/024-m8-restart-browser.json)

The browser reopened the same shortage and recoveries after restarting `db`, `engine` and `web`, then again after `compose stop` and `compose up -d --no-build`. A one-off `compose run --rm --no-deps migrate` reported that there was nothing to migrate. Counts and ordered database fingerprints matched for organisations, entities, relationships, snapshots, simulation results, recoveries and migrations. The tested state included three snapshots, six results and three recovery records. [Persistence results](../../evidence/test-results/024-m8-restart-browser.json)

Laravel passed **53 tests and 628 assertions** with Pint and PHPStan in a disposable release-derived PHP container using the locked development dependencies and a separate PostgreSQL test database. The pinned Python base image passed `pip check` and **24 pytest tests** with the locked test dependencies. The counts match M7. Edge ran on the Windows host against Docker; the production frontend build ran in the Docker build stage, with separate native frontend checks recorded in the session. [Regression commands and results](../../evidence/sessions/024-m8-release-readiness.md)

## Deployment security and public-release prerequisites

| Severity | Finding and disposition |
| --- | --- |
| High · public-release gate | The verified profile binds to loopback, uses local HTTP and runs Laravel’s development server. Before public hosting, use a production-serving configuration and verify HTTPS, secure cookies, debug settings and secret provisioning on an approved target. |
| Medium · open accessibility evidence | Live screen-reader speech and a complete keyboard-only walkthrough remain outstanding. The mobile minimap still partially covers the Backup server in the fitted graph. At 390 CSS px, the Backup server remained selectable with the keyboard through the structured list and opened its inspector. This check found no loss of that essential path. [Mobile structured list](../../evidence/screenshots/024-backup-server-mobile-list.png) |
| Medium · audit scope | The Composer and npm advisory checks reported no findings for their lockfiles. Python dependency consistency passed. Python advisory coverage and base-image CVE coverage remain unverified. |
| Local checks passed | Debug was disabled, the runtime key was configured and the web, engine and PostgreSQL processes ran without root privileges. All three containers had privileged mode disabled. The inspected image environment and app directories showed no supplied credentials or `.env` files. None of the five configured secret values appeared in the collected service logs. The Laravel container received 401 from the internal engine health endpoint without the token and 200 with it. [Container security receipt](../../evidence/test-results/024-m8-container-security.json) |

The 390 px comparison retained accessible attribution at 17.85:1 in light mode and 15.26:1 in dark mode. Axe reported zero violations on the scanned comparison and retained items for manual review. Partial keyboard checks included focus, graph zoom, the structured view, recoveries and saved evidence. [Browser receipt](../../evidence/test-results/024-m8-restart-browser.json)

## Reference-host timings

Edge 158 ran on the Windows host. Docker had eight logical CPUs and 7.67 GiB of memory. The repeat used the M6 school fixture and the same five-region stretch fixture, with one first visit and 20 warm samples each. Submissions stayed 6.25 seconds apart, with the delay excluded from timings. All 42 results matched the expected shortage. [M6 method](../05-test/STAGE_REVIEW.md#performance-method) · [Raw Docker measurements](../../evidence/test-results/022-docker-benchmark.json)

| Fixture | Warm observations | Graph readiness median / p95 | Visible result median / p95 | Engine median / p95 |
| --- | ---: | ---: | ---: | ---: |
| Standard · 41 nodes, 41 edges | 20 | 283 / 333 ms | 274.5 / 305 ms | 2 / 3 ms |
| Stretch · 205 nodes, 205 edges | 20 | 480 / 561 ms | 912.5 / 939 ms | 13 / 62 ms |

The first visit measured 420 ms for graph readiness and 343 ms for the visible result on the standard fixture. The stretch fixture took 470 ms and 1,069 ms. Both standard warm p95 measurements met the provisional 2,000 ms budgets on this Docker host. The M7 native timing concern did not recur under these conditions. Stretch remains a reference measurement. [M7 timing finding](../06-review/STAGE_REVIEW.md#ranked-findings)

## Recovery rehearsal and approval

A PostgreSQL custom-format backup restored into a fresh Docker project with its own volume. The restored database matched the source counts for four organisations, five snapshots, 48 simulation results and three recovery plans. The ordered snapshot, result and recovery records also matched. The rehearsal checked data restoration on the tested release schema. An application rollback across two different release revisions remains unexercised. [Restore receipt](../../evidence/test-results/022-docker-restore.json) · [Recovery instructions](LOCAL_RELEASE.md#backup-and-recover)

## Documentation, evidence and approval

The [release runbook](LOCAL_RELEASE.md) now covers prerequisites, checkout, data seeding, health, stop/start, migration reruns, troubleshooting and recovery. Review updates are in this checkpoint and lifecycle records. New evidence includes [Session 024](../../evidence/sessions/024-m8-release-readiness.md), [restart and browser results](../../evidence/test-results/024-m8-restart-browser.json), [security results](../../evidence/test-results/024-m8-container-security.json), and [a mobile screenshot](../../evidence/screenshots/024-backup-server-mobile-list.png). Together with [Session 022](../../evidence/sessions/022-stage-7-docker-release.md), these record the developer’s decision, build, runnable local release and observed outcomes for the [competition rubric](../../evidence/RUBRIC_MAPPING.md).

**Decision requested** · Approve the completed M8 local Docker evidence. The original roadmap places **M9 — Automate** next. Its earlier local work is recorded separately and paused at this M8 review gate. GPT‑6.2 Sol at Medium is recommended for workflow and evidence validation. Suggested commit message `docs: complete M8 Docker release verification`. [Approved roadmap](../02-plan/ROADMAP.md) · [Earlier M9 record](../08-automate/STAGE_REVIEW.md)
