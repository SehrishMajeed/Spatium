# Implementation checklist

Legend: `[x]` verified, `[~]` in progress or partially evidenced, `[ ]` not started, `[?]` blocked by an external decision/input.

## Milestone 0 — approvals and feasibility

- [x] Consolidated master specification reviewed.
- [?] Obtain and review teacher's original `AWD Projects.docx`, current rubric, exact page-count rule, and full course coverage.
- [?] Obtain teacher approval for a custom project and confirm IEEE/CVF paper acceptance.
- [~] Primary paper and related-work links recorded; detailed section-by-section study remains.
- [x] Local development toolchain recorded.
- [?] Obtain friend's renderer source, working sample, character contract, dependencies, license/reuse/public-distribution permission, and credit wording.
- [ ] Inventory local/VPS CPU, RAM, storage, and expected inference constraints before model testing.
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

- [ ] Begin only after owner approval.
- [ ] Inspect hardware and install/test llama.cpp.
- [ ] Evaluate a license-compatible small GGUF candidate; Qwen2.5-3B-Instruct is only an untested starting point.
- [ ] Generate the pilot grid without grammar and with GBNF at decoding time.
- [ ] Record renderability, termination, raw output, and CPU latency for both modes.

## Milestone 3 — deterministic validation

- [ ] Define reciprocal walls/junctions, enclosure, doors, entrance, region labels, accessibility, adjacency, and open-plan semantics.
- [ ] Implement shared syntax/spatial/requirements statuses and rule-level evidence.
- [ ] Test true/false fixtures including malformed intersections, disconnected rooms, duplicates, missing entrance, invalid doors, dimensions, and timeouts.

## Milestones 4–9

- [ ] Shared design system, landing/workspace/required routes, responsiveness, and renderer adapter.
- [ ] MongoDB CRUD/history, then maintained authentication and owner-scoped accounts.
- [ ] Protected n8n product and benchmark workflows with durable jobs where needed.
- [ ] Frozen benchmark, controlled paired experiment, raw evidence, and measured analytics.
- [ ] Accessibility, motion, browser/integration/security/performance testing, and final UX polish.
- [ ] Approved Vercel/Atlas/VPS deployment and end-to-end verification.
- [ ] Academic documents, research report, demo, sources, screenshots, configuration, and honest limitations.
