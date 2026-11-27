# Session 008 — Design approval and application foundation

| Field | Record |
| --- | --- |
| Date | 2026-11-27 |
| Interface | Codex desktop |
| Recommended model | GPT-6.2 Sol |
| Recommended reasoning effort | High |
| Actual model used | Pending developer confirmation |
| Actual reasoning effort | Pending developer confirmation |
| Selection rationale | Multi-framework integration, migrations, Fortify, tenant isolation and security checks |
| Deviation rationale | Pending verification of the displayed model and reasoning effort |
| Approved Design commit | `fe29225efbd6d4e8a2844133574fa721a08d9ac5` |
| Application foundation commit | `eb44c166ac7c69b595a1d59a01e2c8f459f43309` |

## Developer decisions

The developer approved Design subject to verifying the architecture, data dictionary and ERD, simulation specifications and security design. The [attached brief](008-original-prompt.txt) ends in Section 11. The developer continued it in chat, confirming Compose, locked dependencies, authentication and authorisation tests, service integration, documentation, evidence and local commits. They approved the recommended model and effort and directed that exact displayed settings remain pending until verified. They required their approval before Milestone 4.2 and limited this milestone to local work.

## Implementation

- Verified the Design package against approved Plan requirements and inspected the staged Design diff before committing. Imported the [official Laravel React starter](https://github.com/laravel/react-starter-kit/tree/50a9f6c1011183b6a005eda47625f910ea99fb80) through an ignored staging folder. Preserved original Git history and documentation. Locked Laravel 13.44.1, Inertia Laravel 3.8.0, Inertia React 3.11.0, React 19.3.1 and the frontend toolchain. Retained Fortify registration, login, reset and password handling. Disabled optional email verification, two-factor and passkeys under the approved scope.
- Added owner-only organisations, transactional initial membership, scoped route resolution and Laravel policies. Added PostgreSQL constraints and separate runtime, migration and test roles. The responsive Inertia shell includes the organisation switcher, profile settings, original SVG mark and theme controls.
- Added private FastAPI readiness and a bounded Laravel HTTP client. A deployment-configured allowlist of authenticated user IDs controls the operator status page, independently of organisation ownership. Responses use typed error codes and readiness versions. The engine has no app database credentials. Real environment files, keys, generated assets and local dependency directories are ignored.
- Added Compose and two Dockerfiles with pinned base image digests. Documented native and container startup, mail placeholders, UTC handling, the isolated database test connection and the remaining Docker runtime check.

## Observed verification

| Check | Result |
| --- | --- |
| `composer validate --strict`, platform requirements and `composer test` | Manifest and platform checks passed. Pint and Larastan passed. 35 PHPUnit tests passed with 161 assertions. Composer reported no package advisories during lock resolution. |
| PostgreSQL 18.0 | Four foundation migrations applied to the isolated native app database. Runtime could insert organisations and had no schema CREATE privilege. The dedicated test role was denied a connection to the app database. Laravel's database connection reported UTC. |
| Node 22.23.5 and npm 10.9.9 | `npm ci`, `npm run build`, `npm run check` and `npm run types:check` passed. Runtime dependency audit returned zero advisories. |
| Python lock and tests | Fresh virtualenv installs from the lock passed `pip check`. Seven Pytest cases passed on Windows Python 3.13.13 and on Ubuntu WSL Python 3.12.3. |
| Native Laravel to FastAPI | The Laravel client returned ready, engine 0.1.0 and schema 1.0. A direct unauthenticated request returned HTTP 401. A real refused connection returned unavailable. The production cookie configuration reported Secure, HttpOnly and SameSite=Lax. |
| Edge browser with synthetic data | Registration, empty state, creation and edit, safe display of punctuation in a name, keyboard workspace switching, mobile sidebar, light/dark settings and logout passed. A credentialed POST without CSRF proof returned 419. A foreign workspace returned 404. Non-operators received 403. The operator UI displayed real engine readiness. [Overview screenshot](../screenshots/008-foundation-overview.png) |
| Docker Compose | The digest-verified standalone Compose 5.8.0 accepted the configuration and resolved all four services. Docker was absent from Windows and WSL, so container image builds and startup remain unverified. |
| Git | Staged changes passed whitespace checks and a scan for common credential patterns. Only environment examples were staged. Verified 222 local links and preserved all 34 traceability IDs. Source checkout attributes enforce the line endings checked by Pint and the frontend formatter. Local commits preserved the repository history. |

Recovered from a Wayfinder check during initial bootstrap, a Windows file lock during an npm reinstall, and Larastan's process memory ceiling. Re-ran the checks in dependency order using a successful clean npm install and an explicit PHPStan process memory limit. The starter still reports deprecation notices for indirect Vite Plus dependencies.

## Checkpoint

Foundation implementation and native verification are complete. The [environment report](../../docs/04-build/ENVIRONMENT_VERIFICATION.md) records the Docker limitation. Milestone 4.2 requires the developer's approval. The graph and simulation algorithms are later milestones.
