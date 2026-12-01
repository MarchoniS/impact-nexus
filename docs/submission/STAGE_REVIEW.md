# ImpactNexus final submission readiness

**1 December 2026 · B. Conditionally ready.** The runnable local Docker release, demonstration and evidence pack are ready for review. Publication needs the developer’s decision on the target repository, source license and existing Git author metadata. The first hosted Actions run and actual competition submission follow publication approval.

The audit began on clean `master` at `0aa28528af4b1a63198dd41af16f7d2a6f42af6e`. The candidate adds preparation documents and evidence to that application and CI baseline. The preparation commit is the source archive revision. [Approved roadmap](../02-plan/ROADMAP.md) · [Development status](../../DEVELOPMENT_STATUS.md)

## Lifecycle coverage and decisions

The effort entries below come from recorded recommendations or developer decisions. The runtime identified the GPT‑6 family in later sessions. Exact displayed variants and actual effort remain unverified. [Model log](../../evidence/MODEL_USAGE.md) · [Capabilities](../../evidence/CAPABILITY_USAGE.md) · [Human decisions](../../evidence/HUMAN_DECISIONS.md)

| Stage and objective | Decision, artifacts and verification | Codex use and effort rationale | Status and limits |
| --- | --- | --- | --- |
| **Understand · M0.** Identify a decision worth testing. | Developer grounded the problem in school and asset system experience and approved a synthetic school case. Codex compared documented alternatives and separated firsthand experience from hypotheses. `ff0e95f`. [Discovery checkpoint](../01-understand/STAGE_REVIEW.md) · [Session 005](../../evidence/sessions/005-stage-2-reconciliation.md) | Research, source comparison and scope synthesis. Medium was proposed for consolidating findings and validating documents. | Approved. Observed incidents, severity and a measured workflow baseline remain open. |
| **Plan · M0P.** Set the MVP and acceptance criteria. | Developer approved the 13-document planning package and kept AI and expanded optimisation optional. Codex checked 34 traceability mappings, risks and demo acceptance. `53c687a`. [Plan checkpoint](../02-plan/STAGE_REVIEW.md) · [Traceability](../02-plan/REQUIREMENTS_TRACEABILITY.md) | Requirements reconciliation, document editing and traceability checks. Medium was recommended for structured scope and dependency checks. | Approved. The roadmap uses an estimated workload and unconfirmed entrant calendar. |
| **Design · M1.** Define the data, calculation and service boundaries. | Developer approved Laravel-controlled authorisation, a stateless private engine, immutable snapshots and deterministic qualified capacity allocation. Codex wrote versioned contracts and a hand-worked fixture ledger. `fe29225`. [Design checkpoint](../03-design/STAGE_REVIEW.md) · [Fixture ledger](../03-design/DEMO_DATA_DESIGN.md) | Architecture, data modelling, contract design and an independent calculation baseline. High was recommended for service boundaries and allocation. | Approved. The model uses weekly capacity and rejects unsupported cycle and feedback cases. |
| **Build · M2–M5.** Deliver the keyless school workflow. | Developer approved foundation, graph, engine, Studio and recovery milestones, then accepted the audited build. A standby eligibility defect was fixed and regression-tested before Test. `eb44c16`, `1ded1cd`, `95e2bbe`, `d234e1e`, `adcbf78`, `296b27f`. [Build and milestone reviews](../04-build/BUILD_READINESS_REVIEW.md) · [Audit and correction](../../evidence/sessions/018-build-readiness-audit.md) | Repo editing, fixture and contract implementation, native tests and browser verification. Medium was recommended for routine UI integration, High for recovery correctness and cross-stack constraints. | Approved. Scope covers the documented synthetic demo and approved event types. |
| **Test · M6.** Check correctness, isolation, accessibility and timing. | Developer accepted independent numerical and runtime evidence. Checks covered fixture outcomes, snapshot consistency and tenant/CSRF behavior. Browser audit found weak attribution contrast and the native standard result p95 narrowly missed its provisional budget. `5486368`. [M6 review](../05-test/STAGE_REVIEW.md) · [Numerical oracle](../../evidence/test-results/019-numerical-oracle.json) | Regression design, browser and accessibility automation, and timing analysis. The plan recommended Medium for routine tests and higher effort for oracle disagreement. | Approved with findings carried forward to Review and Deploy. |
| **Review · M7.** Rank findings and apply approved fixes. | Developer approved scoped graph contrast and semantics changes first, then accepted the release candidate. Codex fixed the shared canvas and checked focus, names, both themes and regression. `bcc3f40`, `eee02cb`. [M7 review](../06-review/STAGE_REVIEW.md) · [Fix verification](../../evidence/sessions/021-stage-6-accessibility-fixes.md) | Targeted code review, browser and axe testing. Medium was recommended for the focused patch and higher effort for request timing review. | Approved with documented screen-reader, full keyboard-only and minimap limitations. |
| **Deploy · M8.** Build, operate and recover a local Docker release. | Developer approved Docker installation and detailed release evidence. Clean builds, keyless demo, tested container suites, restart and recovery rehearsals, security checks and timing passed locally. `2fb8c0d`, `dbed22d`, `a515629`. [M8 review](../07-deploy/STAGE_REVIEW.md) · [Restart receipt](../../evidence/test-results/024-m8-restart-browser.json) | Docker CLI, environment diagnosis, isolated persistence checks and browser smoke. The developer’s brief recommended High for the multi-service validation. | Approved for local Docker. Hosted transport and cross-version application rollback remain unverified. |
| **Automate · M9.** Define CI and validate the verification evidence. | The final-preparation brief authorises M9 acceptance review. GitHub Actions jobs cover application, engine/evidence and keyless browser verification. Syntax, shell checks, negative evidence fixtures and Playwright-managed Chromium passed locally. `71d9e5a`, `0aa2852`. [M9 review](../08-automate/STAGE_REVIEW.md) · [Chromium receipt](../../evidence/test-results/025-m9-chromium.json) | Workflow authoring, commit pin verification, linting and local Docker rehearsal. Medium was recommended for focused verification. | Local acceptance supported. Hosted Ubuntu execution and artifact upload await a GitHub target and authorised push. |

## M9 acceptance and remote CI

The single [verification workflow](../../.github/workflows/verification.yml) triggers on push, pull request and manual dispatch. It uses repository read permission and pinned action commits. Checkout credential persistence is disabled. The application job installs Composer and npm locks and uses a dedicated PostgreSQL account. The engine job installs the Python test lock and validates evidence link targets and JSON. The Docker job installs pinned Playwright and axe, starts an isolated project with temporary credentials, preserves failures and uploads a browser receipt only after success. Job timeouts are 15, 10 and 25 minutes.

The initial local connection-reset failure and fixed retry behavior are documented. The subsequent jobs and acceptance evidence were exercised here and in the M9 sessions. Git has no remote, so branch comparison, hosted execution and artifact retrieval remain pending. Repository visibility and a remote release are separate publication decisions. [M9 recheck](../../evidence/sessions/025-m9-approval-recheck.md) · [Final verification session](../../evidence/sessions/026-final-release-preparation.md)

## Final verification and runnable release

The release is source plus lockfiles, pinned Docker images and a documented Compose startup. The clean-build, migration, service-health, restore, restart and keyless demo evidence support a judge running the release locally. The app uses synthetic seed data and self-registration. The original Docker preview stays on loopback, and the final rehearsal used a separate Compose project. [Release runbook](../07-deploy/LOCAL_RELEASE.md) · [Release notes](RELEASE_NOTES.md) · [Final verification session](../../evidence/sessions/026-final-release-preparation.md)

| Final local check | Observed result |
| --- | --- |
| Frontend and PHP | Production build, TypeScript, lint, format, Pint and PHPStan passed. PostgreSQL-backed PHPUnit passed 53 tests and 628 assertions. The existing compiler directive warning remained. |
| Python engine | Dependency consistency and all 24 tests passed. Counts stayed at the approved 53 Laravel and 24 Python test baseline. |
| Docker and Chromium | Compose built and started the isolated keyless stack. The first browser run timed out on registration navigation. The unchanged retry from a clean Git export passed both scenarios, saved results, recovery prices, keyboard paths and the mobile axe scan. |
| Workflow and documentation | Actionlint, ShellCheck, Compose configuration, Markdown link targets and JSON evidence validation passed. Hosted CI remains pending. |

[Final verification receipt](../../evidence/test-results/026-final-verification.json)

## Competition judging evidence

The weights below come from the developer-supplied brief. The organiser’s public page describes the contest and points entrants to their invitation for details. The entrant submission form, deadline and acceptance of a runnable release in lieu of a live URL still require confirmation from those materials. [Organiser FAQ](https://www.geeksforgeeks.org/build-with-codex#faq)

| Criterion | Weight | Reviewable evidence |
| --- | ---: | --- |
| Lifecycle coverage and depth | 30 | Eight stages above have concrete artifacts, milestone commits and human decisions. The chronology includes a recovery eligibility defect, responsive retest, accessibility review, backup rehearsal and local automation. [Evidence index](../../evidence/README.md) |
| Codex capability use and fit | 25 | Repo guidance and inspection framed scope, terminal tests and independent fixtures checked correctness, Playwright and axe exposed browser behavior, and Docker plus Git validation checked delivery. [Capability usage](../../evidence/CAPABILITY_USAGE.md) |
| Model and reasoning discipline | 20 | Session records separate recommendations, approvals, runtime-family metadata and unknown actual settings. The reason for higher effort is recorded for architecture, allocation and deployment. Routine UI and CI changes had lower proposed effort. [Model usage](../../evidence/MODEL_USAGE.md) |
| Working result and engineering craft | 15 | The synthetic demo connects dependency graph, impacts and recovery to saved immutable inputs. Tests, tenant isolation, Docker recovery, benchmark receipts and CI scripts are linked. [Judge walkthrough](DEMONSTRATION.md) · [M8 evidence](../07-deploy/STAGE_REVIEW.md) · [M9 evidence](../08-automate/STAGE_REVIEW.md) |
| Problem worth solving and originality | 10 | The intended user has to reconcile records, dependencies and qualified capacity when comparing responses. Existing records, timetabling tools and general simulation approaches solve related tasks. ImpactNexus demonstrates the focused combination of causal inspection and two costed recoveries against one frozen school scenario. Comparative usability and incident impact remain hypotheses. [Discovery](../01-understand/PROBLEM_STATEMENT.md) · [Alternatives](../01-understand/COMPETITOR_ANALYSIS.md) |

## Security, hygiene and attribution

The release check covers tracked files, Git history, commit identity metadata, runtime evidence, lockfile advisories, and the source and dependency license indicators. The final decision table below distinguishes publication conditions from limits on a public hosting profile. [Security and verification receipt](../../evidence/sessions/026-final-release-preparation.md) · [M8 container security](../../evidence/test-results/024-m8-container-security.json)

The redacted Gitleaks history scan found zero candidates at the baseline. The tracked-file inspection found environment templates and excluded actual environment files, keys, logs, database dumps and built dependency directories. The screenshots reviewed depict synthetic workspaces. The Git metadata check found one author/committer email identity outside the no-reply and example namespaces. The report omits its value. Composer, npm and pip-audit reported no application dependency advisories for the audited lockfiles.

Trivy 0.76.2 reported the following rows on tagged image exports from the final rehearsal. The counts are package and advisory matches, and can repeat across images. Debian produced all web and engine matches. The database image had Debian findings and compiled Go binary findings. Review applicable fixes and reachability on the target images before production hosting. The counts do not establish application exploitability. [Final verification receipt](../../evidence/test-results/026-final-verification.json)

| Image | High | Critical | Rows with a reported fixed version |
| --- | ---: | ---: | ---: |
| Web | 226 | 5 | 6 |
| Engine | 100 | 2 | 6 |
| Database | 141 | 4 | 33 |

The PHP package metadata declares MIT. The repository has no root license text. Confirm the intended repository-wide license and copyright notice before publication. The imported Laravel React starter describes itself as MIT, and `components.json` identifies shadcn/ui. The graph keeps its visible React Flow attribution. [Laravel starter](https://github.com/laravel/react-starter-kit#license) · [shadcn/ui upstream notice](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md) · [React Flow upstream license](https://github.com/xyflow/xyflow/blob/main/LICENSE)

Representative metadata checked locally includes MIT for Laravel, Inertia, React, React Flow, Tailwind CSS and FastAPI, ISC for Lucide, and BSD-3-Clause for NetworkX and Uvicorn. The source release resolves dependencies from lockfiles. Preserve the applicable notices for imported source and any separately distributed binaries. [Composer lock](../../composer.lock) · [Frontend lock](../../package-lock.json) · [Engine lock](../../simulation-engine/requirements.lock)

## Remaining conditions and limitations

| Type | Condition |
| --- | --- |
| Publication approval | Confirm the GitHub target and explicit authorisation for the reviewed branch push and separately for the release tag and release page. Confirm that the existing Git author and committer identity can be made public. The history includes one email identity outside GitHub’s no-reply namespace. |
| Publication approval | Confirm the repository-wide license and copyright line. Confirm final deliverable and deadline rules from the invitation or submission portal. |
| Pending hosted evidence | Once the initial push is approved, observe all GitHub Actions jobs and inspect the browser receipt artifact. The local evidence covers the existing verified workflow and the runnable release. |
| Public hosting prerequisite | Replace the local serving profile with an approved production configuration and validate TLS, secure cookies, debug settings and credentials. Triage the observed high and critical runtime image advisory rows and apply relevant fixes before public hosting. |
| Non-blocking local demo limitations | The minimap partly overlaps the Backup server in the fitted map. At 390 px the structured list provided keyboard access to its inspector. The live screen-reader and complete keyboard-only walkthroughs remain open. Weekly capacity does not establish slot-level timetable feasibility. |
| Evidence limitations | Exact historical model variants and effort remain unverified. One actual workflow baseline and operational incident are still missing. The verified recovery drill covers restoring the tested schema, with cross-version application rollback still open. |
| Deferred by scope | Assisted AI, reverse optimisation, imports, propagation animation and broader operational integrations remain optional. The rollout uses the approved keyless synthetic core. |

## Publication checklist and commands

- [x] Review all eight lifecycle stages and the local runnable release evidence.
- [x] Prepare the judge README, demo walkthrough, evidence index and release notes.
- [ ] Developer approves this report, repository target, license, attribution and release history visibility.
- [ ] Confirm published files, commit and tag against the approved review. Observe hosted CI and retrieve its receipt.
- [ ] Verify anonymous repository access and submit using the organiser’s entrant instructions. Record submission only after it happens.

After approval, set `$repositoryUrl` to the approved empty GitHub repository and `$releaseCommit` to the full SHA of the reviewed preparation commit. The local branch is `master`. The commands below target `main` on GitHub. Inspect the remote branches before pushing. If the repository already has a branch with content, reconcile histories before running the push commands.

```powershell
git status --short --branch
git show --no-patch --oneline $releaseCommit
git remote add origin $repositoryUrl
git ls-remote --heads origin
git push --dry-run origin "${releaseCommit}:refs/heads/main"
git push -u origin master:main
git ls-remote --heads origin main
```

Run the real push only if local `master` still points to the reviewed SHA. Open the repository's **Actions → Verification** run for `$releaseCommit`, check its three jobs and download `impact-nexus-browser`. With an authenticated GitHub CLI, the equivalent commands are:

```powershell
gh run list --workflow verification.yml --commit $releaseCommit
gh run watch $runId --exit-status
gh run download $runId --name impact-nexus-browser
```

After that workflow succeeds and the tag is approved:

```powershell
git tag -a v1.0.0-competition.1 $releaseCommit -m 'ImpactNexus competition release'
git push origin refs/tags/v1.0.0-competition.1
```

Use [release notes](RELEASE_NOTES.md) if a release page is approved. Suggested preparation commit message `docs: prepare ImpactNexus competition release`.
