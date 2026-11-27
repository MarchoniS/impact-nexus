# Risk register

Likelihood and impact are qualitative. H means high, M medium and L low. Priority reflects exposure and whether a risk threatens correctness, safety or the competition submission. All reviews below are pending Design or the indicated milestone.

| ID | Risk | Likelihood | Impact | Priority | Mitigation | Contingency | Review status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R01 | Scope exceeds solo capacity | H | H | High | Lock the Must demo and time-box vertical slice | Defer optional modules and simplify configuration | Open · M3 |
| R02 | Simulation produces incorrect numbers or paths | M | H | High | Independent oracle, invariants and versioned semantics | Block release and correct against regression case | Open · M1/M6 |
| R03 | Circular dependencies produce loops or misleading counts | M | H | High | Specify bounded cycle policy and independent fixtures | Explicitly reject unsupported cycle patterns | Open · M1/M4 |
| R04 | Shared resources are counted more than once | H | H | High | Track shared supply and assert conservation per provider | Simplify model allocation and rerun the oracle | Open · M4 |
| R05 | Invalid capacity or mixed units distort coverage | M | H | High | Validate numeric ranges, units and horizons. Check served and uncovered demand against fixture totals. | Restrict demonstration to supported unit and horizon and rerun the independent cases | Open · M1/M5 |
| R06 | Recovery recommendation is infeasible or overstates coverage | M | H | High | Re-evaluate candidates with identical constraints and pin costs | Suppress invalid candidates and show the blocking reason | Open · M5 |
| R07 | Organisation data leaks across tenant boundaries | M | H | High | Verify membership, scoped queries and two-tenant tests | Block release until fixed and independently retested | Open · M2/M7 |
| R08 | AI invents actions or results | M | H | High if enabled | Schema checks, approved facts, user confirmation and keyless core | Disable the optional integration | Open · MO |
| R09 | Graph or engine is slow for declared limits | M | M | Medium | Measure fixture and larger input lab cases, bound runs and graph view | Reduce supported bounds with Design approval and report measurements | Open · M6 |
| R10 | Laravel–Python integration consumes the build window | M | H | High | Prove the versioned boundary in M3 and defer optional infrastructure | Simplify orchestration and return boundary trade-offs for approval | Open · M3 |
| R11 | Release fails on the reviewer environment | M | H | High | Lock dependencies and rehearse clean Docker launch | Use the verified runnable release and document supported host | Open · M8 |
| R12 | Competition evidence is incomplete or discloses private data | M | H | High | Capture each verified session, redact before publication and check links | Re-run reproducible verification and disclose gaps | Open · M9 |
| R13 | Deadline, developer hours or Codex capacity are lower than estimated | H | H | High | Budget the full month, confirm actual remaining hours and protect 10 hours for contingency | Replan at M1 or M3 and obtain approval before reducing essential scope | Open · Plan/M1/M3 |
| R14 | Experience-based hypothesis lacks an observed workflow and baseline | H | H | High | Seek one anonymised validation case and compare current method with the same inputs | Demonstrate technical correctness with synthetic data and disclose the unresolved discovery gap | Open · Plan/M1 |
| R15 | Weekly aggregates hide timetable clashes | M | H | High | Confirm the decision can use aggregate coverage and document the horizon | Scope results as coverage estimates, or revisit the demo in Design if clashes are essential | Open · M1 |
