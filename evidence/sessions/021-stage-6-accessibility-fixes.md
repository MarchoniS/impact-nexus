# Session 021 · Approved graph accessibility fixes

- **Date** · 1 December 2026
- **Interface** · Codex desktop on Windows
- **Review baseline** · `bcc3f40`
- **Developer direction** · “approved”, in reply to the scoped graph attribution contrast and accessible-name changes and their regression checks.
- **Model and reasoning effort** · The runtime identifies the GPT‑6 family. The desktop variant and selected effort are pending developer confirmation. GPT‑6.2 Sol at Medium is appropriate for the focused frontend patch and regression work.

## Changes and verification

The shared graph now uses an opaque theme card background and theme foreground for the React Flow attribution, with a solid two-pixel keyboard focus outline. The dependency map wrapper exposes its existing label as a named group. The browser regression covers the shared canvas in Nexus Graph, Impact Studio and Decision Comparison. [Graph styles](../../resources/css/app.css) · [Canvas](../../resources/js/components/nexus-graph-canvas.tsx) · [Browser harness](../../tests/browser/impact-studio.cjs)

| Command or action | Observed result |
| --- | --- |
| `node tests/browser/impact-studio.cjs` on the pre-fix production assets | The added assertion failed at 4.18:1 in the dark Nexus Graph. The prior M6 axe result recorded 2.79:1 on the light mobile comparison. |
| `npm run build`, `npm run types:check`, `npm run check` | Passed. The existing React compiler directive warning remained in the build. |
| `php vendor/bin/phpunit` and `python -m pytest -q` from `simulation-engine` | Passed. Laravel ran 53 tests and 628 assertions against isolated PostgreSQL. Python ran 24 tests. |
| `node tests/browser/impact-studio.cjs` on the rebuilt app with `STUDIO_AXE_PATH` | Passed in Edge 158 using the native loopback app, FastAPI and PostgreSQL. The attribution measured 15.26:1 in the three dark views and 17.85:1 in the light mobile comparison. The Edge accessibility tree included the named graph group, Zoom In button and attribution link. Keyboard checks passed for focus, zoom, structured-list access, submitting the recovery choices and opening decision evidence. The two saved recoveries reopened with the shortage. [Browser receipt](../test-results/021-m7-browser.json) |
| Mobile screenshot and Windows assistive-technology check | Visually inspected the mobile graph. The minimap covers part of the Backup server node at initial fit. Axe reported zero violations and retained controls naming and contrast items for manual review. The Windows computer-use skill exposed window and accessibility inspection, with no observable screen-reader speech in this session. Screen-reader speech and a full keyboard-only walkthrough are open. [Mobile graph](../screenshots/021-mobile-evidence-graph.png) |

## Outcome

Both approved source fixes passed the measured contrast and browser naming checks. The standalone browser regression used successful keyboard interactions together with programmatic form selection and pointer navigation. Bring the accessibility findings and remaining verification to the release-candidate checkpoint. M8 owns the Docker repeat and performance evidence. [M7 checkpoint](../../docs/06-review/STAGE_REVIEW.md)
