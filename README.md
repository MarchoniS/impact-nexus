# ImpactNexus

**See the impact. Shape the outcome.**

When a teacher is unavailable, a school coordinator needs to know which classes lose coverage, which dependent services are affected, and what a response costs. ImpactNexus connects those questions in one workflow. Model the dependencies, simulate an outage on a frozen snapshot, follow the causal paths, and compare qualified recovery options against the same shortage.

The school is synthetic. The decision problem comes from the developer’s experience with school and asset management systems. An observed incident and measured workflow baseline are still open. [Discovery and alternatives](docs/01-understand/PROBLEM_STATEMENT.md)

![Impact Studio showing the teacher shortage and its downstream effects](evidence/screenshots/018-teacher-shortage-path.png)

## Quick start with Docker

Use Git, a running Docker Engine with Compose, and Python 3.12 or newer. Open a shell in the checked-out repository. Generate your own ignored `.env.compose` using the [environment setup instructions](docs/04-build/APPLICATION_FOUNDATION.md#start-with-docker-compose), then run:

```sh
docker compose --env-file .env.compose config --quiet
docker compose --env-file .env.compose up --build -d
docker compose --env-file .env.compose ps --all
```

Open [ImpactNexus on port 8000](http://127.0.0.1:8000/login). If that port is occupied, put `COMPOSE_HTTP_PORT=18450` in `.env.compose` and open [port 18450](http://127.0.0.1:18450/login). Register a local account, create an organisation, and choose **Nexus Graph → Load synthetic school**. The app uses a new database for a new Compose project and requires no external AI key. [Clean start, health and persistence](docs/07-deploy/LOCAL_RELEASE.md)

## Try the two demonstrations

1. In **Impact Studio**, select **Teacher shortage** and run it. Baseline allocation is 32 weekly periods. With Alder unavailable, allocation is 29 and three periods are uncovered. Inspect an affected class and trace its downstream effect.
2. Open **Compare decisions → Nexus Recovery**. Reserving Birch for Science costs ₹20 and moves one uncovered period from Science to Mathematics. Activating Spruce for three periods costs ₹150 and restores all three. Reopen the run from history to see the frozen inputs and saved evaluations.
3. From the live graph, start a fresh **Primary server failure** scenario. Primary becomes unavailable, Backup remains running, the `ANY` dependency stays satisfied, and School portal remains available. Use the structured graph list to inspect Backup. A scenario with both providers unavailable makes the portal unavailable.

![Nexus Recovery comparing baseline, teacher shortage, and the two recovery options](evidence/screenshots/022-docker-recovery.png)

[Short presenter script and detailed judge walkthrough](docs/submission/DEMONSTRATION.md) · [Independent fixture ledger](docs/03-design/DEMO_DATA_DESIGN.md)

## Architecture and verification

The React and TypeScript UI uses Inertia and React Flow. Laravel authorises each organisation and manages PostgreSQL records, immutable snapshots and saved runs. It sends versioned input to a private Python/FastAPI engine, which calculates qualified shared capacity and downstream effects. Docker Compose publishes only the web port on loopback. [Architecture](docs/03-design/ARCHITECTURE.md) · [Deployment boundary](docs/adr/ADR-011-deployment.md)

On a native development setup with the [isolated PostgreSQL test database configured](docs/04-build/APPLICATION_FOUNDATION.md#run-verification), run:

```sh
composer install
npm ci
npm run build
composer ci:check
python .github/scripts/check-evidence.py
```

Install the engine test lock in a Python virtual environment and run `python -m pytest -q` from `simulation-engine`. The GitHub Actions workflow defines Laravel, frontend, Python, evidence and keyless Docker browser jobs. Local verification includes the Chromium demo. Hosted GitHub execution and artifact upload await the initial authorised push. [Engine test setup](simulation-engine/README.md#run-tests) · [CI workflow](.github/workflows/verification.yml) · [M9 evidence](docs/08-automate/STAGE_REVIEW.md)

## Codex lifecycle, limitations and attribution

The [Codex Evidence Pack](evidence/README.md) traces Understand, Plan, Design, Build, Test, Review, Deploy and Automate through decisions, commits, approvals and observed checks. The [submission readiness report](docs/submission/STAGE_REVIEW.md) records the remaining publication gate.

The capacity model uses weekly periods and does not schedule timetable slots. The mobile minimap partially overlaps the Backup server node, which remains reachable through the structured graph list. Live screen-reader testing and a full keyboard-only walkthrough are open. Public hosting requires a separately verified serving and security configuration. [Known limitations](docs/submission/STAGE_REVIEW.md#remaining-conditions-and-limitations)

Composer metadata lists MIT. Confirmation of the repository-wide license and third-party notices is tracked in the [release review](docs/submission/STAGE_REVIEW.md#security-hygiene-and-attribution). The graph retains its React Flow attribution. [React Flow](https://reactflow.dev/)
