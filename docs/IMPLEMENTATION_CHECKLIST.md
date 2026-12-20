# Implementation checklist

Legend: `[x]` verified, `[~]` in progress or partially evidenced, `[ ]` not started, `[?]` blocked by an external decision/input.

## Milestone 0 — approvals and feasibility

- [x] Consolidated master specification reviewed.
- [?] Obtain and review teacher's original `AWD Projects.docx`, current rubric, exact page-count rule, and full course coverage.
- [?] Obtain teacher approval for a custom project and confirm IEEE/CVF paper acceptance.
- [~] Primary paper and related-work links recorded; detailed section-by-section study remains.
- [x] Local development toolchain recorded.
- [~] Friend's PaTeX renderer source, sample, character contract, Apache-2.0 license, and credit wording inspected. Local golden tests and the Spatium sample render await a working Rust compiler.
- [x] Inventory local CPU, RAM, storage, and inference constraints; see `LOCAL_AI.md`.
- [x] No spending or deployment initiated.

## Milestone 1 — representation, parser, and 2D prototype

- [x] Initialize Next.js App Router + TypeScript + Tailwind + ESLint.
- [x] Freeze the 15 × 9 pilot representation contract.
- [x] Add manually authored valid and invalid fixtures.
- [x] Implement a Unicode-safe parser with evidence-bearing errors.
- [x] Implement a plain SVG 2D renderer from the canonical model.
- [x] Block invalid source from successful rendering.
- [x] Add a responsive dark-first prototype with raw/2D views and a fixture selector.
- [x] Unit tests, lint, typecheck, production build, live HTTP check, and browser verification pass.

## Milestone 2 — local AI feasibility

Prerequisite for the requested frontend refinement: owner review of the pilot viewer design, followed by implementation and verification of the approved UI.

- [x] Owner authorized local AI feasibility.
- [x] Inspect hardware and install/test llama.cpp b12359.
- [x] Evaluate Qwen2.5-1.5B-Instruct Q4_K_M locally on CPU.
- [x] Generate outputs without grammar and with GBNF at decoding time.
- [x] Record syntax eligibility, termination, raw output, and wall-clock latency for both modes in four development attempts.
- [~] Demonstrate a usable generated plan. The development-only topology grammar proved parser-valid output, but later spatial checks found inaccessible rooms; broad dimension-only grammar attempts remain unusable. See `LOCAL_AI.md` and `REFERENCE_ALIGNMENT.md`.
- [x] Preserve raw generation outputs as immutable evaluation evidence; any future edits must create derived versions.

Local callability is verified; usable-plan generation remains unresolved. The topology grammar is a development scaffold, not the final research grammar. The owner subsequently authorized Milestone 3 validation, which exposed this feasibility limitation.

## Milestone 3 — deterministic validation

- [x] Gate Studio rendering on syntax and spatial validity, with separate inaccessible-room sample and unchanged raw-grid inspection.

- [~] Define reciprocal walls/junctions, enclosure, doors, entrance, region labels, accessibility, adjacency, and open-plan semantics. Core connections, door orientation, enclosure, region segmentation, entrance, and reachability are implemented; adjacency and open-plan semantics remain.
- [~] Implement shared syntax/spatial/requirements statuses and rule-level evidence. Pilot room-count requirements are supported; richer expected requirements remain.
- [~] Test true/false fixtures. Parser errors, broken walls, misplaced doors, missing entrance, inaccessible rooms, and room counts are covered; duplicate labels, full enclosure cases, adjacency, and timeout handling remain.

## Milestones 4–9

- [~] Shared design system, landing/workspace/required routes, responsiveness, and renderer adapter. PaTeX sample adapter is implemented but image generation and browser verification remain.
- [x] Local MongoDB accounts, registration to login, protected dashboard, logout and four owner-scoped editable tables. Two-account REST checks passed. See CLASS_DEMO.md.
- [x] Eleven page routes built with Next.js and TypeScript, Tailwind and external CSS.
- [x] Connect Compass locally and verify project creation, read, update and deletion.
- [ ] Verify Atlas and the precise external REST assignment against the final rubric.
- [x] Local protected n8n studio and benchmark webhooks returned completions. Verified offline failure capture, restart and retry in Studio.
- [~] Final frozen benchmark orchestration, durable hosted jobs and live timeout drills remain.
- [ ] Frozen benchmark, controlled paired experiment, raw evidence, and measured analytics.
- [~] Accessibility, motion, browser/integration/security/performance testing, and final UX polish. Keyboard-accessible viewer controls, reduced-motion-safe transitions, and responsive layout are implemented; full browser, security, and performance audits remain.
- [ ] Approved Vercel/Atlas/VPS deployment and end-to-end verification.
- [ ] Academic documents, research report, demo, sources, screenshots, configuration, and honest limitations.

## Deferred product enhancement

- [x] Owner requested projects, saved designs and history for the coursework milestone.
- [ ] If approved, keep editable designs as derived records linked to immutable generations and benchmark evidence.

## Frontend verification
- [x] Signed-in homepage brief to Studio, live generation, checked draft inspection, save and reload.
- [x] Check the three-panel Studio, mobile layout and paired request against a live brief.
