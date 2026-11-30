# Milestone 4.5 review · Nexus Recovery

The developer approved implementation commit `adcbf78` on 30 November 2026. This acceptance audit reviewed baseline `7a8a322` and corrected one eligibility defect found in the already approved implementation. The follow-up is part of the existing M5 scope. [Prior implementation evidence](../../evidence/sessions/017-milestone-4-5-decision-comparison.md) · [Build readiness](BUILD_READINESS_REVIEW.md)

## Acceptance results

| Check | Verification |
| --- | --- |
| Saved shortage and comparison basis | The synthetic weekly snapshot has 41 entities and 41 edges. The saved shortage allocates 29 of 32 periods, with 2 missing in Mathematics and 1 in Science. Both recovery candidates use that saved scenario and return the same 32-period baseline. |
| Reserve allocation | Birch is an active eligible supplier. The ledger records one reserved period for Science. Science improves from 1 uncovered to 0 and Mathematics moves from 2 to 3. The net coverage remains 29 of 32. |
| Standby activation | Spruce is a catalogue standby with the required Mathematics qualification. The ledger assigns three purchased periods to Mathematics. The candidate allocates 32 of 32. |
| Eligibility, capacity and cost | The engine validates graph qualifications, effective supply, consumer demand and allocation limits. One confirmed missing eligibility check allowed standby activation without a usable allocation edge. The added gate rejects that fixture as `invalid_standby` with no price or evaluation. Prices use INR minor units from the frozen catalogue. The browser showed ₹20 and ₹150, and rejected a ₹149.99 standby budget while reporting the known catalogue cost. |
| Unknown price | Invalid standby returns null cost. The comparison disclosure labels null as unavailable. Zero in the baseline and shortage columns is incremental spend on recovery actions, which is zero for those reference rows. |
| Replay and immutability | Edge submitted a second standby candidate on the original shortage. Candidate IDs differed. Input hashes, evaluation result hashes and material outcome were equal. The original saved result, graph projection and snapshot hash were unchanged. A live label edit in the workflow also preserved the historical label. |
| Display and evidence | Edge viewed baseline, shortage and both recoveries, class-by-class changes, the causal path and the allocation ledger. Disclosures now separate gross recovery, displacement and net recovery. The comparison excludes a saved run from a different snapshot. |

| Weekly result | Allocated / required | Uncovered | Gross restored | Displaced | Net restored | Incremental recovery cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Baseline | 32 / 32 | 0 | — | — | — | ₹0 |
| Alder unavailable | 29 / 32 | 3 | — | — | — | ₹0 |
| Reserve Birch for Science | 29 / 32 | 3 | 1 | 1 | 0 | ₹20 |
| Activate Spruce | 32 / 32 | 0 | 3 | 0 | 3 | ₹150 |

Gross is the sum of per-class shortage decreases from the saved shortage. Displacement is the sum of increases on the same basis. Net is gross minus displacement. The view uses the persisted engine quantities and groups them by unit. [Acceptance receipt](../../evidence/test-results/018-build-readiness-browser.json) · [Recovery screenshot](../../evidence/screenshots/018-recovery-comparison.png)
