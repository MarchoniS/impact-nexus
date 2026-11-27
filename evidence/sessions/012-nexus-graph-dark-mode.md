# Session 012 — Nexus Graph dark mode

**Date:** 2026-11-27. **Baseline:** `4cdbc89`. **Scope:** Milestone 4.2 visual verification, before the Nexus Engine approval gate. Actual Codex model and reasoning effort remain pending confirmation. A routine frontend task with browser verification suits GPT‑6.2 Sol at Medium.

A separate headless Edge session with the synthetic school reproduced dark page text disappearing into the background and a canvas that stayed dark when System mode changed to light. The CSS applied a late light foreground token to both themes. The appearance hook also subscribed to the saved setting without tracking its resolved value.

Grouped palette tokens by theme, gave the graph dark surface and edge colors, and subscribed to the resolved theme for live system changes. The rebuilt app passed `npm run build`, `npm run types:check` and `npm run check`. Edge verified dark start, both directions of live System switching, saved Light and Dark overrides, and opening and closing the structured-list editor.

Sampled computed dark colors yielded 17.10:1 for the heading and outline button text, 15.26:1 for graph node and edge label text, 3.35:1 for node boundaries, and at least 6.96:1 for edge strokes. These are targeted contrast checks. [Text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [Non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

The [dark-mode screenshot](../screenshots/012-nexus-graph-dark.png) contains synthetic demo data. Milestone 4.2 remains at the developer approval checkpoint.
