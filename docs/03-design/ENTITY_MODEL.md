# Generic entity model

An entity has a tenant-local code, UUID, label, type, intrinsic state, criticality, optional capacity or demand and unit, plus validated attributes. The organisation itself is the tenancy root and can be represented by an optional graph node for containment or reporting. Type codes classify records. Rule operators apply to typed relationships and validated model roles, independent of any industry's labels.

| Example type family | Typical representation |
| --- | --- |
| Organisation, department, student group, classroom, facility | Context or operational node. Containment is distinct from availability. |
| Employee, teacher, supplier | Provider capacity when applicable, qualification codes and typed eligibility. |
| Course, class, activity | Demand and unit where applicable, plus prerequisites. |
| Server, network equipment, software service, database | Operational provider or dependent with ALL or ANY gates. |
| Budget | Monetary context with explicit currency. No implicit conversion into supply or teaching demand. |

During the competition seed from a versioned fictional-school template. Represent type definitions as bounded attribute descriptors (code, scalar/array type, required flag, allowed values, length and numeric bounds). Allow trimmed strings, boolean, bounded integer or enum and bounded arrays of those scalars. Reject unknown keys, arbitrary nesting or expressions, unrecognised enum values, missing required fields and schema changes incompatible with existing entities. Prefer stable qualification codes, sorted and deduplicated. Store common searchable and constrained fields as columns. Match units by canonical code and horizon from the snapshot. Actor labels and PII are excluded from compute inputs; use synthetic display labels only in demo metadata.

Extending a template adds seed definitions and graph data, preserving the core runtime when model roles and operators already exist. A new operator or unit conversion requires an engine version, explicit validation and new test cases. Criticality is informational in the core release. It does not implicitly affect allocation order.
