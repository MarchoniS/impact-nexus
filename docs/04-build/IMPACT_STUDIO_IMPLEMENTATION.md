# Impact Studio

Impact Studio opens from an organisation’s Nexus Graph or the workspace sidebar. The desktop workspace pairs the Scenario Builder with the shared React Flow canvas and Impact Intelligence. Smaller viewports stack the same panels and provide section links. The graph list offers the same entity and relationship selection through keyboard-accessible buttons.

## Run the synthetic demonstration

1. Start the local services using the [foundation guide](APPLICATION_FOUNDATION.md), or open [Organisations](http://127.0.0.1:8000/organizations) if they are already running.
2. Create or open a synthetic organisation, open **Nexus Graph**, and choose **Load synthetic school** on an empty graph.
3. Choose **Open Impact Studio**. In the Scenario Builder, select **Teacher shortage**. Inspect Alder and review the displayed **Set unavailable** event. You can use **Capture current graph** to pin the source before running.
4. Choose **Run simulation**. Inspect Mathematics or Science under **Affected entities**. Select a recorded causal path and use **Zoom to causal path** for a close view. In **Allocation inspector**, choose Birch to see the shared assignments.
5. Reopen the Teacher shortage run from **Simulation history**. Use **Duplicate scenario** to edit the original inputs on the same snapshot and submit a separate run.
6. Choose **Current organisation** as the source and select **Primary server failure**. After running, select the School portal in **Graph list**. Its **ANY** dependency remains satisfied by Backup server even though Primary server is unavailable.

## Inputs and persistence

The builder supports one to twenty ordered unavailability events with distinct running targets. Search and entity-type filters restrict the picker. Operators can edit, remove and reorder events, include a description, and choose a saved snapshot or capture the live graph. The synthetic templates appear when their matching targets are present and running. Laravel validates the graph and target IDs in the selected organisation. The submitted order and description are stored with the scenario. Since unavailability events commute, the engine keeps its canonical sort for input hashing and cause reference ordinals. The description stays with Laravel.

The browser uses the normal session-protected Laravel endpoints. Existing run lease, idempotency, response validation and tenant guards remain authoritative. A synchronous request shows **Submitting** until the server responds. Saved Pending, Running, Completed and Failed labels reflect the actual run state. Reopening history performs a read. It never starts a new run. The history table supports case-insensitive scenario search, status filtering and ten rows per page. It exposes the pinned snapshot and engine version, outcome coverage where present, and UTC timestamps.

## Graph and analysis

Historical results always load the full graph and labels from the run’s immutable snapshot. Baseline and outcome modes change state and dependency labels on that same topology. The canvas retains zoom, pan and fit controls, adds a minimap and expanded view, and distinguishes graph position, impact classification, and operational status. Search, relationship filters and the impact filter apply to the canvas and list. Selecting an entity or edge exposes its recorded dependency evidence. **Causal path only** isolates a recorded chain for a legible graph or list view.

Causal inspection shows before and after state, actual triggers, affected resources, rules and directed paths where the engine returned them. A highlighted path remains visible when graph filters exclude one of its nodes. A shared-capacity consequence may have ledger evidence without a directed path from the target. The engine response has no globally ordered propagation steps. This release provides static causal inspection with no playback control.

Coverage bars begin at zero and use the same 0–100 scale. The comparison table includes required, allocated and uncovered quantities by unit, alongside counts of running and unavailable entities and satisfied dependencies. Coverage differences are percentage points. Zero demand and unavailable metrics are displayed explicitly. The allocation inspector reads the persisted ledger for provider utilisation, remaining capacity, dependent assignments, and eligible suppliers. It displays no financial metrics.

See the [4.4 review and verification](MILESTONE_4_4_REVIEW.md) for actual results and release limits.

## Repeat the browser checks

The [Playwright verification script](../../tests/browser/impact-studio.cjs) creates fresh synthetic users and workspaces on a local development instance. With the services running, point it to the available Playwright module and installed browser. Its default application URL is `http://127.0.0.1:8000`.

```powershell
$env:STUDIO_PLAYWRIGHT_MODULE = "$PWD/.local/browser-smoke/node_modules/playwright-core"
$env:STUDIO_BROWSER_PATH = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
$env:STUDIO_SCREENSHOTS = "$PWD/.local/studio-44"
node tests/browser/impact-studio.cjs
```

The optional `STUDIO_AXE_PATH` points to a local `axe.min.js` for the mobile decision comparison scan. The optional `STUDIO_FAILURE_BASE_URL` points to a second local instance using the same development data and an unreachable engine URL. It exercises the failed-run screen while the main instance remains available. Use the foundation guide’s test database for the Laravel suite.
