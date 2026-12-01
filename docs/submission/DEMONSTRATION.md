# ImpactNexus competition demonstration

## Presenter script · about four minutes

| Time | Show | Say |
| --- | --- | --- |
| 0:00–0:35 | The 41-entity synthetic school in Nexus Graph | “A teacher’s absence creates a decision across qualifications, classes and dependent services. This model makes those relationships inspectable before anyone changes live operations.” |
| 0:35–1:30 | Impact Studio and the **Teacher shortage** run | “Alder’s absence takes allocation from 32 to 29 weekly periods. Mathematics loses two periods and Science loses one. The result shows the affected classes and the downstream academic service. The run is tied to this saved snapshot.” |
| 1:30–2:35 | **Compare decisions → Nexus Recovery** | “₹20 reserves one Birch period for Science. Science recovers that period and Mathematics loses one more, so the total gap stays at three. ₹150 adds three qualified Spruce periods and closes the whole gap. Both options use the same saved shortage.” |
| 2:35–3:15 | **Primary server failure**, then **Graph list** | “The primary server is unavailable. The Backup server keeps the `ANY` dependency satisfied, so the School portal remains running. When both providers are unavailable, the portal becomes unavailable.” |
| 3:15–4:00 | History, Docker runbook and Evidence Pack | “The saved run and alternatives reopen with the original inputs. A clean Docker stack runs the keyless demo. The evidence includes the eight Codex lifecycle stages, the test results and the local CI rehearsal.” |

## Judge walkthrough

1. Start the [local Docker release](../07-deploy/LOCAL_RELEASE.md). Check that database and engine report healthy, migrations exited with code 0 and the login page responds. Register your own local test account. From **Organisations**, create or open a workspace, open **Nexus Graph** and select **Load synthetic school** on an empty graph. The fixture has 41 entities and 41 directed relationships.
2. Inspect the relationship direction in Nexus Graph. In **Impact Studio**, choose **Teacher shortage** and inspect the generated event that makes Alder unavailable. To explicitly save the starting graph, use **Capture current graph** before running. Select **Run simulation**. Confirm the baseline and outcome and inspect the affected classes and Academic service in the causal inspector. The allocation ledger shows provider contributions and binding capacity constraints.
3. Open **Compare decisions** on the shortage run. Under **Nexus Recovery**, choose **Reserve Birch for Science** and **Evaluate recovery**, then choose **Activate Spruce** with quantity **3** and evaluate. Expand each outcome. Both options refer to the same frozen scenario. The difference between gross and net recovery is visible in the comparison.

   | Outcome | Allocated periods | Mathematics uncovered | Science uncovered | Incremental cost |
   | --- | ---: | ---: | ---: | ---: |
   | Baseline | 32 | 0 | 0 | ₹0 |
   | Teacher shortage | 29 | 2 | 1 | ₹0 |
   | Reserve Birch for Science | 29 | 3 | 0 | ₹20 |
   | Activate Spruce | 32 | 0 | 0 | ₹150 |

4. Return to **Impact Studio → Simulation history** and reopen the shortage. Verify its snapshot and 90.63% allocation coverage, then reopen the comparison to see both evaluations. The verified restart probe reopened the same saved records after restarting containers and rerunning migrations. The snapshot check renamed the live teacher in the synthetic test and confirmed that the saved result still showed the original label. [Restart and immutability evidence](../../evidence/test-results/024-m8-restart-browser.json)
5. Start **Impact Studio** from the live Nexus Graph and choose **Primary server failure**. Run the scenario, select **Graph list**, inspect **School portal**, and check the satisfied `ANY` dependency and functioning Backup server. To demonstrate losing redundancy, duplicate that scenario and add an unavailable event for **Backup server**. The combined outage makes the portal unavailable. At 390 CSS px, the structured list also gives a keyboard path to the Backup server inspector. [Mobile structured list](../../evidence/screenshots/024-backup-server-mobile-list.png)
6. Open the [independent ledger](../03-design/DEMO_DATA_DESIGN.md), the [Docker verification](../07-deploy/STAGE_REVIEW.md) and the [CI evidence](../08-automate/STAGE_REVIEW.md). Use the [Evidence Pack](../../evidence/README.md) to find the original decisions and the test receipts.

The model compares weekly teaching periods on synthetic inputs. A live screen-reader walkthrough and a complete keyboard-only rehearsal remain open. The mobile minimap partially obstructs a node in the fitted map. The structured list provides the tested alternative. [Final limitations](STAGE_REVIEW.md#remaining-conditions-and-limitations)
