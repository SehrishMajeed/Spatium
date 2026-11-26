# Frontend implementation prompt

Act as a product designer and frontend engineer for Spatium, a research prototype for residential floor-plan generation.

Improve the existing Studio so a first-time visitor can identify the current sample, switch between its plan and raw grid, inspect problems, and export the exact grid. Preserve the drafting-paper, graphite, and blueprint-blue identity. Use one coherent button group with visible selection, clear secondary actions, keyboard focus, and minimum 44px targets. Stack controls on narrow screens and respect reduced motion. Keep prototype limitations visible. Do not introduce fake generation, progress, search results, accounts, or unsupported renderer features.

Implement in the existing Next.js components without adding a UI dependency for a small set of controls. Check valid/invalid switching, export whitespace, responsive layout, lint, and types. Record verification gaps honestly.

## References reviewed

- Material app bars: https://m3.material.io/components/app-bars/ — describe the page and emphasize one or two essential actions.
- Material desktop components: https://m3.material.io/foundations/desktop/components — avoid stretching controls across large panes.

## Current task

Improve the Studio toolbar and sample context. Search is deferred until there is a real collection large enough to need it. This brief was prepared using Prompt Engineering Architect on 26 November 2026 and executed at the owner's request.
