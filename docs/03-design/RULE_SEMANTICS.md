# Versioned rule semantics

Bundle `education-1` uses the following typed policy. A rule version is a published, immutable definition with a stable semantic version and exact content hash. Only schema-defined parameters are accepted. Engine dispatch uses an allowlist of built-in operators. Generic types can be added without new tables when their roles, units and rules obey the supported contract.

| Operator | Availability | Meaning |
| --- | --- | --- |
| ALL | Must | Every listed provider satisfies the running predicate. |
| ANY | Must | At least one listed provider satisfies the running predicate. A redundant path can preserve availability without producing an impact. |
| THRESHOLD | Must | Sum of globally allocated integer quantities reaches requested capacity D for the period. Below D, coverage may be partial. |
| WEIGHTED | Deferred | Use explicit non-negative scaled proportions summing to 10,000 basis points per group, combined with provider satisfaction against a declared threshold. Requires separate support for degradation and interaction with allocation. |
| OPTIONAL | Deferred | Failure of an optional provider may attach a degradation indicator or advisory measure, but by itself cannot trip a hard gate. Severity or penalties need an approved versioned rule. |

A running intrinsic entity with no groups is running. An unavailable intrinsic entity or one with any failed hard gate is unavailable. A gated-off demand still counts as unmet in the service baseline comparison. With gates satisfied, a threshold consumer is running for D = 0 or full allocation, degraded for positive partial allocation, and unavailable for zero allocation at positive demand. Rule-version resolution is fixed per snapshot. Unsupported operators return a typed error, including if received through import or an edit.
