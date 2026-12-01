# Stage 7 — Deploy · Milestone M8

**1 December 2026 · Local Docker verification.** The developer approved release candidate `eee02cb` and the Docker Desktop installation. The clean container build used a Git export of `2fb8c0d`. [M7 decision](../06-review/STAGE_REVIEW.md) · [Local release runbook](LOCAL_RELEASE.md)

## Clean build and demo

Docker Desktop 4.101.0 ran Linux containers on WSL 2 with Docker Engine 29.10.1 and Compose 5.8.1. Compose built the pinned images without build cache and initialised a new PostgreSQL volume. PostgreSQL and the private FastAPI engine became healthy, the migrator exited with code 0, and the Laravel login returned HTTP 200. Port 8000 was occupied on the workstation, so the release published web on loopback port 18450 and used the same port in Laravel’s application URL. [Local Docker application](http://127.0.0.1:18450/login) · [Compose and browser receipt](../../evidence/test-results/022-docker-smoke.json)

The Edge smoke loaded the 41-node synthetic school, ran the teacher shortage, reopened it from history, and verified both persisted recovery evaluations. Baseline allocation was 32 of 32. The shortage left three periods uncovered. Reserving Birch for Science cost ₹20 and shifted one uncovered period from Science to Mathematics. Activating Spruce cost ₹150 and restored all three periods. The browser also checked the causal evidence and mobile comparison. [Docker demo screenshot](../../evidence/screenshots/022-docker-recovery.png)

The database and simulation engine had no host port publishing. The engine container had no database credentials and neither the web nor engine container had OpenAI settings. A second synthetic account received HTTP 404 for the first account’s simulation page. A POST without a CSRF token received 419, and the HTTP session cookie used `HttpOnly` and `SameSite=Lax`. Hosted TLS and secure-cookie behavior require verification on a separately approved target. [Security results](../../evidence/test-results/022-docker-smoke.json)

## Reference-host timings

Edge 158 ran on the Windows host. Docker had eight logical CPUs and 7.67 GiB of memory. The repeat used the M6 school fixture and the same five-region stretch fixture, with one first visit and 20 warm samples each. Submissions stayed 6.25 seconds apart, with the delay excluded from timings. All 42 results matched the expected shortage. [M6 method](../05-test/STAGE_REVIEW.md#performance-method) · [Raw Docker measurements](../../evidence/test-results/022-docker-benchmark.json)

| Fixture | Warm observations | Graph readiness median / p95 | Visible result median / p95 | Engine median / p95 |
| --- | ---: | ---: | ---: | ---: |
| Standard · 41 nodes, 41 edges | 20 | 283 / 333 ms | 274.5 / 305 ms | 2 / 3 ms |
| Stretch · 205 nodes, 205 edges | 20 | 480 / 561 ms | 912.5 / 939 ms | 13 / 62 ms |

The first visit measured 420 ms for graph readiness and 343 ms for the visible result on the standard fixture. The stretch fixture took 470 ms and 1,069 ms. Both standard warm p95 measurements met the provisional 2,000 ms budgets on this Docker host. The M7 native timing concern did not recur under these conditions. Stretch remains a reference measurement. [M7 timing finding](../06-review/STAGE_REVIEW.md#ranked-findings)

## Recovery rehearsal and approval

A PostgreSQL custom-format backup restored into a fresh Docker project with its own volume. The restored database matched the source counts for four organisations, five snapshots, 48 simulation results and three recovery plans. The ordered snapshot, result and recovery records also matched. The rehearsal checked data restoration on the tested release schema. An application rollback across two different release revisions remains unexercised. [Restore receipt](../../evidence/test-results/022-docker-restore.json) · [Recovery instructions](LOCAL_RELEASE.md#backup-and-recover)

**Decision** · The developer requested the next step after the M8 handoff. Work proceeded into local M9 verification automation. Hosted transport and the M7 accessibility follow-ups remain open. [Session 022](../../evidence/sessions/022-stage-7-docker-release.md) · [M9 checkpoint](../08-automate/STAGE_REVIEW.md)
