# System architecture

**Status.** Proposed at Stage 3. The approved baseline remains the [SRS](../02-plan/SRS.md). One browser application and one stateless compute service meet the MVP. No framework has been initialised.

## Context

~~~mermaid
flowchart LR
    Owner["Organisation owner"] --> Web["ImpactNexus"]
    Reviewer["Competition reviewer"] --> Web
    Web -. "Optional draft and explanation" .-> AI["External OpenAI API"]
~~~

## Containers

~~~mermaid
flowchart LR
    Browser["Browser · React and Inertia"] -->|"Same-origin HTTPS"| App["Laravel web application"]
    App -->|"SQL · app role"| DB[("PostgreSQL")]
    App -->|"Private HTTP · service identity"| Engine["Python FastAPI"]
    App -. "Optional database queue" .-> Worker["Laravel worker"]
    Worker -.-> DB
    Worker -.-> Engine
~~~

## Components and ownership

~~~mermaid
flowchart LR
    UI["React pages and graph"] --> Routes["Laravel routes and policies"]
    Routes --> Graph["Organisation and graph"]
    Routes --> Runs["Scenario and run orchestration"]
    Routes -.-> Extensions["Import and AI adapters"]
    Graph --> Store["Tenant-scoped repositories"]
    Runs --> Store
    Runs --> Client["Typed engine client"]
    Client --> Types["FastAPI contract validation"]
    Types --> Rules["Graph and rule evaluation"]
    Rules --> Flow["Shared capacity allocation"]
    Flow --> Explain["Metrics and causal explanations"]
    Types -.-> Search["Recovery evaluator and optional reverse search"]
    Search --> Rules
~~~

| Boundary | Responsibilities |
| --- | --- |
| Laravel core | Own identity, sessions, organisation membership, entity and relationship CRUD, scenarios, immutable capture, run execution and recovery coordination, result and audit persistence. Tenant scope is established at ingress and verified for each referenced row. |
| Laravel extensions | Optional import preview and commit, optional AI draft interpretation and explanation, and future risk or saved comparison queries. Reuse application permissions and validators. |
| React | Overview, graph inspection/editing, forms, Impact Studio, impact and recovery views, same-run comparison and history. UI state and formatting do not determine authorisation, allocations or causal outcomes. |
| Python | Validate contract, construct graph, check cycles and rules, compute baseline and consequences, allocate qualified shared capacity, explain effects, evaluate recoveries and optionally search bounded reverse actions. No database connection, browser identity, AI access or application writes. |
| PostgreSQL | Authoritative tenant data, graph definitions, immutable input/result payloads, lifecycle state and audit receipts. |

## Simulation execution

~~~mermaid
sequenceDiagram
    participant B as Browser
    participant L as Laravel
    participant D as PostgreSQL
    participant E as FastAPI
    B->>L: Submit scenario and idempotency key
    L->>L: Check session, CSRF, membership and payload
    L->>D: Resolve key, capture snapshot and acquire run lease atomically
    D-->>L: Committed run and pinned input
    L->>E: Authenticated simulate request with deadline
    E-->>L: Validated result or typed error
    L->>D: Compare lease and commit result or failure and audit
    L-->>B: Redirect to scoped run status and result
~~~

## Data import sequence · Should

~~~mermaid
sequenceDiagram
    participant B as Browser
    participant L as Laravel
    participant D as PostgreSQL
    B->>L: Upload bounded CSV or JSON for preview
    L->>L: Validate actor, format and all references
    L-->>B: Redacted validation summary and preview token
    B->>L: Confirm preview token
    L->>D: Recheck actor and graph revision; apply and audit atomically
    L-->>B: Success or retryable stale-preview error
~~~

## AI scenario interpretation · Should

~~~mermaid
sequenceDiagram
    participant B as Browser
    participant L as Laravel
    participant A as AI provider
    B->>L: Request optional draft
    L->>L: Verify actor, feature flag and minimal permitted context
    L->>A: Bounded request for structured output
    A-->>L: Untrusted proposal
    L->>L: Validate shape, targets and scope; discard invalid draft
    L-->>B: Editable proposal or manual entry fallback
    B->>L: Confirm via the ordinary scenario form
~~~

## Deployment

~~~mermaid
flowchart LR
    Client["Reviewer browser"] -->|"Local loopback or HTTPS ingress"| Web["Laravel web image"]
    Web -->|"App database network"| Store[("PostgreSQL volume")]
    Web -->|"Dedicated engine network"| Compute["FastAPI image"]
    Worker["Optional worker · same Laravel image"] -.-> Store
    Worker -.-> Compute
    CI["GitHub Actions · verification"] --> Images["Versioned Compose release"]
    Images --> Web
    Images --> Compute
~~~

Compose is the primary release. Only web publishes a port, bound to loopback for local use. Engine and database are on separate internal networks with no host port. Migrate with a dedicated role and seed only a new synthetic database after readiness. Use pinned runtime images, health probes, environment examples, backup before schema change, previous images for rollback and a database restore rehearsal. For Railway, deploy separate Dockerfile services with only Laravel public, keep private services within one environment, run migrations once with an approved release step, and verify runtime private DNS and health checks. No external deploy is implied. [Docker startup and readiness](https://docs.docker.com/compose/how-tos/startup-order/) · [Railway private networking](https://docs.railway.com/networking/private-networking/how-it-works) · [Railway Dockerfiles](https://docs.railway.com/builds/dockerfiles)

## Trust boundaries

~~~mermaid
flowchart TB
    U["Untrusted browser, form input and uploads"]
    subgraph App["Public ingress and authorised application boundary"]
      W["Laravel policies, validation and orchestration"]
    end
    subgraph Data["Database network"]
      D["PostgreSQL restricted roles"]
    end
    subgraph Compute["Private engine network"]
      E["FastAPI · internal authentication and bounded compute"]
    end
    A["Untrusted optional AI output"]
    U -->|"TLS and session CSRF"| W
    W -->|"Bound queries and composite tenant keys"| D
    W -->|"Authenticated versioned request"| E
    E -->|"Validate result before persistence"| W
    W -. "Allowlisted outbound HTTPS" .-> A
    A -. "Validate and require human confirmation" .-> W
~~~

See [API contracts](API_CONTRACTS.md), [security](SECURITY_DESIGN.md) and [implementation order](IMPLEMENTATION_BLUEPRINT.md).
