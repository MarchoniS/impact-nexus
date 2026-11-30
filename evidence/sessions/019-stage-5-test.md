# Session 019 · Stage 5 Test evidence

- **Date** · 30 November 2026
- **Interface** · Codex desktop on Windows
- **Tested Build** · `296b27f`
- **Objective** · Independently check the synthetic education outcomes, rerun regressions, exercise browser accessibility and measure interaction times for M6.
- **Developer decision** · The developer accepted the audited Build at `296b27f` and authorised M6. After the session limit interrupted the work, the developer asked to “continue from the last where 5hr limit cross”. Stage 6 requires a separate decision.
- **Model and reasoning effort** · The continuation runtime identifies the GPT‑6 family. The displayed variant and effort for both parts of M6 are pending developer confirmation. GPT‑6.2 Astra at High is recommended for M7 because the findings span graph accessibility and end-to-end request timing.

## Work and verification

| Activity | Observed result |
| --- | --- |
| Independent integer enumeration and Design ledger | Baseline 32/32, shortage 29/32, reservation 29/32 at ₹20, substitute 32/32 at ₹150. Both optimal class-level splits for the shortage are in the receipt. [Numerical receipt](../test-results/019-numerical-oracle.json) |
| PostgreSQL concurrent capture | Capture waited for a separate graph writer and returned both committed edits in revision 3. [Concurrency receipt](../test-results/019-concurrent-snapshot.json) |
| PHP gates | The continuation reran `php vendor/bin/phpunit`, `php vendor/bin/pint --test` and `php vendor/bin/phpstan analyse --memory-limit=512M --no-progress`. All passed, including 53 tests and 628 assertions against the isolated PostgreSQL test database. |
| Engine and frontend gates | The continuation reran `python -m pytest -q` from `simulation-engine` and `npm run build`, `npm run types:check` and `npm run check` from the repository root. All passed, including 24 Python tests. The production frontend build emitted the existing React compiler directive warning. |
| Native Edge and axe-core | Recovered the browser receipt and inspected the synthetic 390 CSS px comparison screenshot. One of ten scanned surfaces reported an attribution contrast violation. [Browser receipt](../test-results/019-browser-accessibility.json) · [Mobile screenshot](../screenshots/019-decision-mobile.png) |
| Local browser tenant and CSRF checks | The continuation used `node .local/stage-5/security-smoke-resume.cjs` against a temporary native loopback server. The probe was adjusted for Laravel’s stored destination after registration and the configured session-cookie suffix. The foreign route returned 404, the POST without a CSRF token returned 419, and the session cookie used `HttpOnly` and `SameSite=Lax`. [Isolation receipt](../test-results/019-local-tenant-isolation.json) |
| Native timing | Recovered the first visits and 20 warm samples per fixture. All 42 result checks passed. Warm standard result p95 was 2,014 ms against a provisional 2,000 ms budget. [Raw timing samples](../test-results/019-native-benchmark.json) |
| Compose configuration and runtime | The interrupted run recorded that `docker-compose.exe config --quiet` passed. Docker Engine was unavailable for startup on this host. |

The continuation used repository and Git inspection, terminal checks, local receipt recovery and screenshot inspection. The local probes ran against synthetic fixture workspaces. The evidence package includes the receipts and the screenshot used by the checkpoint. The browser and benchmark receipts were produced before the interruption.

## Outcome

The checkpoint records the observed correctness and regression results, the browser finding, the timing gap and remaining verification. A complete keyboard and screen-reader walkthrough remains open. M8 owns clean Docker startup and M9 owns CI verification. Stage 6 awaits acceptance of M6 evidence and express authorisation. [M6 checkpoint](../../docs/05-test/STAGE_REVIEW.md)
