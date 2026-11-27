# Security architecture

## Browser and tenancy

Use Laravel session auth with rotation on sign-in and invalidation at sign-out. Hash passwords using the framework, rate-limit auth and write routes, and set HttpOnly, SameSite=Lax and Secure on hosted HTTPS cookies. Local loopback uses its documented development transport. Verify CSRF for every browser state change; retain same-origin routing and expected content types. Apply body and pagination limits. Do not expose account enumeration, debug pages or raw framework/engine errors.

Resolve the workspace from the route through the authenticated user's organisation_users membership. Policies verify owner scope on every read or write, including nested IDs, history, candidate and audit. Tenant-scoped repositories receive a verified organisation context and always constrain queries or instantiate through scoped relations. Derive org_id and actor from auth. Foreign records return a uniform not-found response, with a safe audit category where appropriate. Do not send derived unauthorised records in Inertia props. Use bound queries and allowlisted sorts. Composite FKs constrain links and references, including target group ownership. A connection with the runtime role could read multiple tenants if a query is incorrectly scoped; include two-tenant negative tests across every key route and defer RLS unless the added connection and job context is justified.

Only an owner may capture a snapshot, create a scenario, run compute, evaluate recovery or read stored artifacts. Scoped idempotency keys do not grant access. In dedicated application transactions, guard revisions and leases and recheck ownership at finalisation if it could change. Snapshots/results have insert-and-read grants, versioned data and immutable input columns. Avoid exposing raw JSONB or audit details generically. Cache any tenant views by verified organisation and revision. Production DB backups and maintenance jobs have separate roles and controlled access.

## Private compute and resources

Keep engine and database unexposed, with separate networks. Engine holds a dedicated rotating internal token and no database, user session or AI credential. Laravel uses one configured, non-user-selectable engine URL and a short deadline, credential protected in transit. Use TLS or approved encrypted private transport between hosts, and a dedicated internal bridge for single-host Compose. Use different secrets by environment, process-local env/mounts, minimal network reachability, and redacted logs. Container non-root and resource limits are deployment acceptance checks.

Bound bytes before decoding, validate strict contract fields, cap graph/events/query rows, enforce one compute slot per process, and check deadline in BFS, trace and search. Release leases on handled failure; expired leases require fencing. Sanitize engine diagnostics and preserve typed failure state without partial results. Deny external URLs in graph or scenarios. Log correlation, actor, tenant and outcome without raw payload, secrets or PII.

## Optional ingress and egress

CSV/JSON import performs streaming bounded parsing. Proposed optional caps are 2 MiB, 2,000 rows and 25 columns, with tenant graph limits still enforced. Check format, field/record bounds, graph revision, relationships and duplicates. Reject non-text/invalid UTF-8, strip no unsupported structure silently, store previews scoped to tenant and actor with 15-minute expiry, and apply atomically on confirmation. Use no external URL imports. Treat formula-like text as data and neutralise it if exported later. Delete temporary uploads after preview or expiry.

Optional AI uses a fixed provider host, feature flag, bounded inputs/outputs, cost and timeout controls, no tools or live writes and minimal approved context. Prefer typed synthetic IDs with facts, redact personal and secret data, and validate structured suggestions as untrusted before an explicit confirmation. Render all output as plain text. A provider failure preserves the manual flow. Input text cannot change policy, request routing or permissions. Never pass server secrets or cross-tenant graph context to the provider.

Use environment examples with placeholders, local/CI/hosting secret stores and separate maintenance roles. Do not log authorisation headers, environment variables or raw request bodies. Verify accidental exposure checks before public release. See [threat model](THREAT_MODEL.md) and [contracts](API_CONTRACTS.md).
