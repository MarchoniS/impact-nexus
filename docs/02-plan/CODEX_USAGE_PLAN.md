# Codex usage plan

Capability and model choices below are recommendations. Choose the equivalent available model in the Codex picker and confirm the displayed name and reasoning effort in each actual session. A general-purpose coding model suits routine work, while a stronger reasoning model is justified for decisions with integration, correctness or security consequences.

| Stage | Planned capabilities | Recommended model and effort | Rationale |
| --- | --- | --- | --- |
| 2 Plan | Repository inspection, source verification, documentation edits and consistency checks | GPT-6.2 Sol, medium if available | Requirements synthesis and traceability benefit from structured reasoning. |
| 3 Design | Architecture critique, source and compatibility checks, ADR drafting, contract and test-oracle review | GPT-6.2 Astra, high if available | Coupled model semantics, data boundaries and trade-offs require deeper review. |
| 4 Build | Focused edits, terminal tests, targeted debugging and Git diff review | GPT-6.2 Sol, medium, with Astra high for difficult engine or contract defects | Most implementation can be verified incrementally. Allocation and concurrency issues merit extra reasoning. |
| 5 Test | Independent fixture calculation, automated tests, browser smoke and performance measurement | GPT-6.2 Sol, medium, with Astra high for oracle disagreement | Tests are routine once the expected outcomes are independent and anomalies may require deeper analysis. |
| 6 Review | Read-only diff review, static checks and focused security/correctness analysis | GPT-6.2 Astra, high | Review must account for cross-tenant access, shared capacity and failure paths. Record findings before edits. |
| 7 Deploy | Terminal, local Docker smoke, release and rollback instructions | GPT-6.2 Sol, medium | The task is operational and bounded by verifiable checks. |
| 8 Automate | Workflow editing, verification, artifact and evidence checks | GPT-6.2 Sol, medium for CI changes and low for routine formatting checks | CI permissions and failures warrant review while simple checks can use lower effort. |

## Actual usage

See the [model log](../../evidence/MODEL_USAGE.md), [capability log](../../evidence/CAPABILITY_USAGE.md), [earlier planning session](../../evidence/sessions/003-stage-2-plan.md) and [current reconciliation](../../evidence/sessions/005-stage-2-reconciliation.md). Confirm actual model and reasoning effort for each session. Record only tools that ran and distinguish commands drafted, local results observed and remote results observed. Use actual screenshots, outputs and commit IDs when available. Preserve human decisions and corrections at stage gates.
