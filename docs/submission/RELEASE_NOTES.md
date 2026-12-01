# ImpactNexus competition release candidate

**Proposed tag** `v1.0.0-competition.1`

The local source release includes tenant-scoped Nexus Graph, deterministic Impact Studio simulations on immutable snapshots, causal and allocation evidence, saved history and the two Nexus Recovery alternatives. The school fixture and infrastructure scenario run without an external AI key.

The approved Docker release runs as Laravel/Inertia/React, PostgreSQL and the private FastAPI engine. Compose publishes only the web port on loopback. A versioned checkout includes the lockfiles, image digests, environment generator, database initialisation steps and troubleshooting instructions. [Install and run](../07-deploy/LOCAL_RELEASE.md)

The teacher-shortage run allocates 29 of 32 weekly periods. A ₹20 reservation recovers one Science period and displaces one Mathematics period. A ₹150 standby activation recovers all three. In the infrastructure example, the Backup server preserves the portal when the Primary server is unavailable. [Demo walkthrough](DEMONSTRATION.md)

Local verification includes Laravel and Python regression suites, a Chromium demo, container restarts, a separate-volume restore, and workflow and evidence checks. Hosted CI and a publicly configured deployment remain future verification. The known accessibility and model limits are recorded at the release gate. [Release readiness and limitations](STAGE_REVIEW.md#remaining-conditions-and-limitations)
