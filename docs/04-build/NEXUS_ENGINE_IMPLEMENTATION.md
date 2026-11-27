# Nexus Engine implementation

Milestone 4.3 implements a synchronous, deterministic simulation of resource unavailability on a frozen organisation graph. The verification screen shows baseline and simulated weekly capacity, existing and new shortages, causal explanations and recent runs.

## Run the local demonstration

1. Start PostgreSQL, Laravel and FastAPI using the [foundation startup guide](APPLICATION_FOUNDATION.md). Apply migrations with the migrator role and build frontend assets. Where the services already run, restart FastAPI after updating its source. Laravel and FastAPI need the same private service token in their local environment files.
2. Open [the local organisation page](http://127.0.0.1:8000/organizations). Sign in or register a local account, create an organisation and choose **Open Nexus Graph**.
3. Select **Load synthetic school** on a blank graph, then **Open Impact Studio**. The original verification view has been replaced by [Impact Studio](IMPACT_STUDIO_IMPLEMENTATION.md).
4. Select the **Teacher shortage** template. Confirm its **Set unavailable** event targets **Alder** and choose **Run simulation**. Baseline demand and allocation are 32 weekly periods. The simulation allocates 29, leaves 3 uncovered and shows 90.63% coverage, a decrease of 9.38 percentage points.
5. Open a causal explanation and use the history link to reopen the saved run. The live graph still offers Alder as a running entity. On **Settings → Appearance**, Light, Dark and System apply to the same verification screen.

## Snapshot and run lifecycle

Laravel acquires the organisation graph revision lock, rechecks owner membership, validates the graph, and captures typed entities, live states, relationships, dependency groups, eligibility, quantities, units and pinned rule semantics. This transaction stores a schema-versioned snapshot and display labels, then persists the scenario and a pending run. The computation payload is canonical UTF-8 JSON. Keys are sorted, graph arrays and qualifications use stable ordering, quantities are integers and SHA-256 identifies snapshot, input and result content. An identical snapshot is reused within its organisation. Captured labels remain available after live edits.

PostgreSQL composite foreign keys scope references to their owning organisation. Triggers protect snapshots, rule versions, frozen run inputs, completed results and terminal runs. FastAPI holds no database connection and evaluates baseline and outcome separately. Laravel stores a result and the terminal run state in the same transaction only after validating schema, version, IDs, hashes, quantities and references.

An identical idempotency key and submission reopen the existing run. A changed submission using the key receives HTTP 409. A pending or expired run can be retried explicitly, with at most three attempts. Acquiring a new lease fences off expired owners. A run that reached a terminal failure can be submitted again with a fresh key.

## Calculation

- NetworkX orders the active provider-to-dependent topology by UUID. Relationship records retain IDs and group membership. Administrative, containment and financial links provide context without propagating availability. Active cycles and downstream feedback into allocation participants return structured errors.
- Hard groups require every member in **ALL** or at least one functioning member in **ANY**. Multiple hard groups on a dependent must all pass. **THRESHOLD** compares assignment against demand and yields running, degraded or unavailable states. Zero-demand threshold groups pass if the entity and its hard gates allow operation.
- Education rules use a single seven-day pool of integer periods. The allocator uses Edmonds–Karp maximum flow. Source-to-provider limits enforce shared capacity, provider-to-consumer arcs require eligibility and obey pair limits, and consumer-to-sink limits enforce demand. Reverse residual arcs allow earlier assignments to move if that increases total service. Breadth-first search uses canonical UUID order for deterministic ties. The objective is maximum total allocated periods.
- Demand remains visible when a consumer is unavailable. Uncovered demand is required minus allocated, clamped to zero. Coverage is allocated divided by demand times 100. Utilisation uses the same calculation with available provider capacity as its denominator. Zero denominators yield undefined ratios. The API stores ratios as exact integer pairs. The screen rounds percentages to two decimals and expresses coverage change in percentage points.
- Baseline and outcome contain dependency evaluations and the allocation ledger. Each material impact appears once and records before/after state and quantity, triggering events, changed rules or shared-pool evidence and up to eight traced directed paths. A shared-capacity effect can reference the pool even when it has no directed path from a scenario target. Redundant services that remain operational and retain their service level are excluded from the affected-entity count.

## Service boundary

`GET /health`, `POST /v1/validate-graph` and `POST /v1/simulate` use the private bearer secret. Pydantic models forbid extra fields. FastAPI rejects duplicate JSON keys, applies a 1 MiB input cap and a 4 MiB result cap, limits active work to one computation per process and checks a monotonic budget of up to 3 seconds. The graph limits are 500 entities and 2,000 each for groups and relationships. Laravel disables redirects, applies bounded timeouts, checks result identity and ledger conservation, and persists structured failures without a result. Execution timing and IDs remain outside the deterministic result hash.

## Milestone limits

Education rules 1.0 accept `set_unavailable` on currently running entities. Other event types, `WEIGHTED`, `OPTIONAL`, recovery evaluation, reverse simulation and AI remain outside the approved 4.3 contract. The solver allocates aggregate weekly capacity. Individual timetable slots, priorities, fairness, financial metrics and mixed-unit allocation are outside this release. The original verification screen displayed the latest 20 runs. Impact Studio replaces that list with filtered, paginated history. Review the verification evidence and outstanding release checks at the [Milestone 4.3 checkpoint](MILESTONE_4_3_REVIEW.md).
