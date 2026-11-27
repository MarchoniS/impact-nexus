# MVP scope

The developer's experience supports testing an explainable dependency and recovery workflow. Teacher shortage serves as the representative synthetic case. The observed workflow, measurable time savings and actual decision-maker remain discovery gaps.

| MoSCoW | Scope |
| --- | --- |
| Must | Authentication and organisation management, generic entities and relationships, interactive dependency graph and synthetic school, manual scenario, immutable snapshots, deterministic direct and indirect impacts, capacity and service coverage, causal explanations, two recovery alternatives, baseline/shortage/recovery comparison, history, automated verification and reproducible local release. |
| Should | Reverse simulation, natural-language scenario drafting and assisted explanations, risk intelligence, CSV and JSON imports, Decision Tournament for saved options and animated impact propagation. |
| Could | PDF reports, additional industry templates, advanced graph analytics, a visual rule builder and scheduled synchronisation. |
| Won’t have this release | Native mobile, subscription billing, advanced enterprise integrations, enterprise marketplace, complex microservice infrastructure, advanced predictive ML, universal industry support, XLSX imports and advanced administration. |

## Solo build boundaries

- One fictional tenant fixture for the public demonstration and a second tenant for isolation tests. Support simple organisation creation and a small set of typed entities and relationships. Defer advanced roles, a visual rule editor and live integrations.
- Model one bounded horizon and one coverage unit for the education case. Simulate availability loss and explicit recoveries against a shared baseline. If the real decision needs slot-level clash detection, use Design to assess that gap. Avoid claiming schedule feasibility from weekly coverage alone.
- Evaluate two explicit options before considering automatic search. The Must comparison shows baseline, shortage and both recoveries for one run. The Should Decision Tournament compares at least two separately saved options on a shared basis and shows their trade-offs. Keep incompatible options out of numerical comparisons.
- Build a graph inspection path and a structured accessible equivalent before animations and custom layout work.
- Prefer a runnable Docker release. Public deployment and publication require approval. Optional AI and imports proceed only after verified Must criteria and protected release time.

See [SRS](SRS.md), [backlog](PRODUCT_BACKLOG.md) and [roadmap](ROADMAP.md).
