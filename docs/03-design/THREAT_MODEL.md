# Threat model

Assets are credentials, sessions, organisation model and imports, immutable evaluation history, SQL and engine access, and release/evidence integrity. Trust transitions are illustrated in [architecture](ARCHITECTURE.md#trust-boundaries). Use synthetic demo data and the planned defensive verification in [test strategy](TEST_STRATEGY.md).

| Threat | Preventive controls | Verification | Residual exposure |
| --- | --- | --- | --- |
| Account misuse and session theft | Standard auth, hash passwords, rotation, expiry, generic errors, rate limits and HTTPS cookies | T01 auth/session lifecycle and approved production config checks | Stolen active browser sessions and credentials remain possible. |
| IDOR or cross-tenant exposure | Scope routes, policies, queries, result links, history, filesystem/previews and cache; compound tenant keys | T11 cross-tenant denial and constraint tests for every record type | Privileged SQL and missing scope in new queries require review. |
| SQL injection | Bound queries, allowlisted ordering and no executable custom rules | T11 validate parameter use and safe filter rejection | Raw SQL added later needs review. |
| XSS | Encode rendered values and avoid raw markup, safe URL allowlists and CSP where practical | T02/T11 verify labelled text remains text and no unexpected rendering | Third-party UI library bugs remain possible. |
| CSRF | Same-origin sessions, CSRF on write routes, secure cookie settings | T11 assert missing/invalid tokens denied and valid forms accepted | A same-origin script bug can bypass expected interaction. |
| Unsafe import | Size and shape caps, tenant-bound preview, complete validation, atomic write and expiring storage | T18 improper and stale data denied with no partial mutation | Optional processing consumes bounded CPU even on rejected files. |
| SSRF | No arbitrary URLs; fixed configured private engine and optional provider destination, controlled egress | T12/T17 verify user data cannot change destinations and only approved services are called | Misconfigured deployment or trusted DNS needs operator review. |
| Prompt injection or unsafe suggestions | Minimal facts, no tools, strict typed validation and human confirmation | T17 mocked invalid draft, no backend action without permission, omitted key smoke | Generated wording can still mislead; derive metrics from engine only. |
| Internal service exposure | Dedicated networks, no published engine/db port, service auth and protected transport | T12 and T15 check ingress mappings and auth failures | Compromised app can exercise its authenticated access. |
| Secret leakage | Environment secret storage, reduced log context, audit allowlists and release scans | T11/T15 check log and release artifacts, secret rotation procedure | Operators with privileged host access can read runtime environment. |
| Resource exhaustion and unbounded graphs | Byte/count/time ceilings, bounded parser/solver, quotas, backpressure and SCC rejection | T06, T12, T14 test hard limits and bounded compute branches | Oversized but valid workloads can contend until limits are tuned. |
| Partial writes, stale retries or snapshot mutation | Atomic persistence, immutable input/output, leases, bound attempt count and scoped idempotency | T04, T08, T12 rollback, concurrent edit, stale response and retry verification | Lost application request may leave an expired lease pending explicit retry. |

Review severity and residual risk before release. Security cases check preventive controls using synthetic tenants and malformed-input boundary assertions. Mark actual findings and review outcomes in the evidence pack when tests run.
