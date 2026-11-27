# Milestone 4.2 — Nexus Graph

## Run the graph locally

Start the database and Laravel application with the [foundation guide](APPLICATION_FOUNDATION.md). Apply the graph migration with the configured PostgreSQL migration role. Install the locked frontend dependencies and run `npm run build`. Sign in, create or select an organisation, and open **Nexus Graph** from the sidebar or organisation settings.

- **Load synthetic school** loads the fictional Northbridge Learning Academy into an empty graph. **Set up graph types** installs the catalogue for an empty workspace where you want to create your own graph.
- **Map** shows provider-to-dependent arrows, with dashed lines for contextual relationships. Pan, zoom, fit, and select an entity or edge to inspect it. **Structured list** offers keyboard-operable access to the same entities, relationship direction, types, and group semantics.
- **Add entity** and **Add relationship** open forms with tenant-scoped options. Edits and removals use the same scoped access checks. When deleting an entity with relationships, the editor lists them and requires confirmation before the transaction removes those links and any groups left empty.

## Persistence and validation

PostgreSQL stores five graph tables for entity types, entities, relationship types, dependency groups, and relationships. Composite tenant references bind entities to their catalogues, each provider and dependent to the same organisation, and each relationship group to the relationship's dependent. PostgreSQL enforces allowable states, semantics and kinds, unique codes and relationships, bounded quantities, and a single threshold group per dependent. [Migration](../../database/migrations/2026_11_27_010000_create_nexus_graph.php)

Each graph write locks the organisation and checks the resulting graph before incrementing its revision. A failed check rolls back the edit and any new group. Graph reads take a shared organisation lock while assembling the view. Laravel resolves membership and applies organisation policies on both reads and writes. The graph is limited to 500 nodes and 2,000 relationships or dependency groups each. [Graph store](../../app/Services/Graph/GraphStore.php) · [Graph rules](../../app/Services/Graph/GraphRules.php)

Allocation requires a capacity provider, a demand consumer, matching units, and qualifications required by the group. The initial catalogue uses `periods-per-week` and validated qualification-code arrays. The UI uses bundled type descriptors. Authoring custom descriptors and registering additional capacity units are outside this milestone.

Operational relationships use ALL or ANY. Allocation relationships use THRESHOLD and may set a per-edge transfer limit. Administrative, containment and financial edges provide context. A topological traversal rejects cycles involving propagating edges, then a traversal from allocation consumers rejects paths to other allocation participants. Validation ignores intrinsic availability for these topology checks. Shape and eligibility validation prepare the graph for numerical evaluation in Milestone 4.3. [Direction and semantics](../03-design/DEPENDENCY_MODEL.md)

## Synthetic fixture and checkpoint

The versioned `education-1` seed contains 41 fictional entities, 41 relationships and 17 dependency groups. It preserves the small STEM oracle's entity order within a tenant and uses different entity identifiers across tenants. The full fixture contains 32 periods/week of configured demand, shared teacher capacity, qualification codes, a standby substitute and a redundant server group. Existing graphs are protected from repeat seed writes. [Fixture](../../demo-data/education-1.json) · [Expected outcomes for later simulation](../03-design/DEMO_DATA_DESIGN.md)

The native implementation and verification are ready for developer review. Detailed results and any open checks are recorded in the [session evidence](../../evidence/sessions/011-milestone-4-2-nexus-graph.md). Milestone 4.3 requires explicit developer approval.
