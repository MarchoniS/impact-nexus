# 027 — Initial publication preflight

**Date** 1 December 2026

**Result** C. Publication blocked by the historical email approval requirement.

The developer approved the initial push to public `MarchoniS/impact-nexus` on `main` after the pre-publication checks pass. The developer approved MIT with “Copyright (c) 2026 Marchoni Sarangthem” and proposed `v1.0.0-competition.1`. Release publication requires separate approval after hosted CI. [Target repository](https://github.com/MarchoniS/impact-nexus)

Codex ran in the desktop workspace and identifies as GPT-6 based. The exact model variant and selected effort could not be independently verified. The developer recommended Medium for the bounded Git, attribution, and release evidence checks.

| Check | Command or interface | Observed result |
| --- | --- | --- |
| Candidate and local refs | `git status --short --branch`, `git remote -v`, `git log --oneline`, `git log -1 --format=%H` | Started with a clean `master` at `3ed1ad2ab86ace8744646574bc4f36fbf7cab1e8` and no remote. Publication documents and license are prepared in the worktree pending the gate. |
| Commit email privacy | Categorised `git log --format=%ae%n%ce` and `git config --get user.email` without printing values. | All 31 commits contain the same personal address in author and committer metadata. The configured commit email is outside the GitHub noreply domain. A GitHub-provided noreply address for future commits has not been verified. The email was absent from the exported non-image file contents checked. |
| GitHub connectivity | `git credential-manager github list`, noninteractive `git credential fill`, authenticated REST GETs for `/user` and the target repository, and `git ls-remote --symref` for HEAD and branch refs. | GitHub authenticated `MarchoniS` and reported push permission. The exact public repository reports `main` as its default branch and returned zero branch refs. No authentication intervention was needed. |
| Hosted CI | GitHub REST GET for the target's `/actions/runs?per_page=1` and inspection of `.github/workflows/verification.yml`. | GitHub reported zero runs. The Verification workflow defines the `application`, `engine-and-evidence`, and `release-smoke` jobs. There are no hosted run IDs, job results, test counts or browser artifacts. |
| License and upstream attribution | Tracked-file inspection, pinned Laravel React starter README and shadcn/ui upstream license review. | Prepared the [MIT license](../../LICENSE) and [third-party notices](../../THIRD_PARTY_NOTICES.md) and updated the README. The starter's pinned README declares MIT and its pinned GitHub license endpoint returned 404. The shadcn/ui copyright notice was retained. |
| History and archive hygiene | Offline Gitleaks 8.30.1 with `git --log-opts=--all --redact=100` on the reviewed bare clone. Tracked paths were reviewed with `git ls-files` and compared with the exported archive. | Gitleaks scanned 31 commits with zero findings. The exported config files are examples. The archive excludes private environment files, credential files, local logs, database files and installed dependencies. The 31 tracked screenshots are covered by the [session 026 visual review](026-final-release-preparation.md). The demonstration uses synthetic fixtures. |
| Runnable source ZIP | Python `zipfile` CRC and Git SHA comment checks, byte-for-byte comparison with a `git archive --format=tar --prefix=ImpactNexus/` export, and Python `hashlib.sha256` comparison with the sidecar. | All 417 files matched the starting commit and passed CRC. Includes Compose, both Dockerfiles, the runbook, demo and evidence. SHA-256 `0c85961b4bd39867fe491b7f4a61178e2ea2efd89ebbb409397c45bfaaa2ef4d`. This ZIP predates the license preparation. Generate the final ZIP and checksum from the final release commit. |
| Publication documentation | `git diff --check`, `python .github/scripts/check-evidence.py`, and relative link and MIT metadata checks. | No whitespace errors. Evidence validation checked links in 112 Markdown files and parsed 19 JSON receipts. Relative links in eight publication and evidence documents resolve. |

The previous local acceptance recorded 53 Laravel tests with 628 assertions, 24 Python tests, frontend verification, workflow and shell validation, and a successful Docker Chromium smoke retry. Trivy's existing runtime image receipt reports high and critical rows for web (226 high, 5 critical), engine (100 high, 2 critical) and database (141 high, 4 critical). These findings concern the images run by the local demo and require triage before public hosting. Application lockfile audits in that receipt reported no advisories. The mobile minimap overlap, live screen-reader walkthrough and complete keyboard walkthrough remain open. [Local verification receipt](../test-results/026-final-verification.json) · [Readiness review](../../docs/submission/STAGE_REVIEW.md)

The publication commit and push await the developer's historical email decision. Hosted CI, the matching release archive, the tag and release page, and the competition entry remain pending. [Draft release notes](../../docs/submission/RELEASE_NOTES.md)

## Human approval follow-up

The developer replied “ok do it” to the explicit request to approve publishing the 31-commit history with its personal author and committer email visible. That decision clears the preflight privacy gate. Release publication remains subject to hosted CI and separate approval.

The authenticated GitHub account record confirmed the login, numeric account ID and creation date for GitHub’s documented ID-based noreply format. The repository-local `git config --local user.email` now uses that address for new commits. The existing commit objects retain their original identities. [GitHub email address reference](https://docs.github.com/en/account-and-profile/reference/email-addresses-reference#your-noreply-email-address)

## First hosted run

`git push -u origin master:main` published `d3cbf16e2162fdd86fca3bc54817b3e30044cf4e`. A subsequent `git ls-remote` confirmed the remote SHA. GitHub Actions started Verification run `46634100824`. The engine job passed 24 tests and evidence validation. The Laravel and frontend job stopped during `npm run build`: Wayfinder's Artisan subprocess exited before the frontend transformed any modules. [First Verification run](https://github.com/MarchoniS/impact-nexus/actions/runs/46634100824) · [Laravel and frontend job](https://github.com/MarchoniS/impact-nexus/actions/runs/46634100824/job/142595951740)

In a disposable Linux container, the two checked-in environment templates and `php artisan key:generate --env=testing` reproduced a `MissingAppKeyException` from the encrypted session driver when Wayfinder resolved the authentication routes. Running `php artisan key:generate` for the normal environment as well allowed the same Wayfinder command to finish. The workflow now generates both keys and adds the requested hosted Actionlint and ShellCheck step with the pinned image from the local rehearsal. Both validators passed locally on the revised workflow and smoke script.
