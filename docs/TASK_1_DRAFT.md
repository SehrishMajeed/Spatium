# Task 1 — Spatium project decomposition

Prepared: 26 November 2026 · Student: Sehrish Majeed

Submission status: draft based on `MASTER_SPEC.md`. The teacher's original Task 1 wording and rubric have not yet been obtained. This document is newly prepared, not a transcript of an earlier AI interaction.

## Project idea

Spatium is a research-based web application for converting written descriptions of single-storey residential spaces into structured floor-plan grids. Users will inspect plans in 2D and, where supported, an isometric view. The research compares the same small language model with normal decoding and grammar-constrained decoding. Syntax, geometry, requested features, latency, and failed attempts will be recorded separately.

The planned stack is Next.js with TypeScript, MongoDB, llama.cpp, GBNF, n8n, Vercel, and an approved VPS. The research is a simplified adaptation of constrained layout generation, not an exact reproduction of a paper's trained model. Teacher approval of the custom project and selected paper remains pending.

## Refined planning prompt

Act as a software engineering instructor helping a BSCS student plan an incremental Advanced Web Development project.

Break Spatium into implementable subparts, ordered by dependency and increasing difficulty. Spatium converts descriptions of single-storey homes into box-drawing grids using a small pretrained local language model. It compares normal and grammar-constrained decoding using the same model, prompts, settings, paired seeds, and independent validation. Use Next.js, TypeScript, MongoDB, llama.cpp, GBNF, n8n, Vercel, and an approved VPS. Start with a handcrafted grid and a 2D viewer. Add accounts after core generation and basic persistence. Keep raw experiment outputs immutable, including failures. Editing must create separate derived versions and comes after generation and validation. Exclude model training, payments, professional CAD, structural analysis, and multi-floor support.

Return only a numbered list of subparts, easiest first. Do not claim features already exist, invent evaluation results, or silently change the research method. Each part must have one concrete deliverable that can be reviewed before the next begins.

## Proposed subparts

1. Confirm the teacher's project requirements, paper acceptance, and assessment criteria.
2. Initialize the Next.js and TypeScript project and preserve project instructions and progress.
3. Define the pilot grid symbols, dimensions, whitespace, doors, and room labels.
4. Create handcrafted valid and invalid examples and a shared parser.
5. Display the pilot grid in an accessible 2D viewer with raw-grid and error states.
6. Run a local pretrained model with normal and constrained decoding and retain every attempt.
7. Implement deterministic geometry, accessibility, and requirement checks with known fixtures.
8. Connect the generation result to the shared validator and eligible renderers.
9. Complete the responsive product workspace and integrate the licensed isometric renderer.
10. Add MongoDB storage, design history, and basic CRUD operations.
11. Add authentication and owner-scoped access to saved designs.
12. Build protected n8n generation and benchmark workflows with failure and timeout handling.
13. Freeze the benchmark, grammar, validator, and model configuration; run paired comparisons.
14. Present measured results, limitations, and failure cases with preserved evidence.
15. Complete accessibility, responsive, security, and performance checks.
16. Deploy to approved services and prepare the research report, demonstration, and academic handoff.

## Follow-up implementation prompt

Start only the first incomplete approved subpart. Inspect the repository and source requirements first. Explain the decision in plain language, make the smallest useful implementation, verify it against concrete acceptance criteria, and update the checklist and progress log. Ask for review before beginning the next milestone. Never report planned work as completed.

## Current evidence and limits

The repository contains a working handcrafted grid viewer, parser, local inference records, and initial spatial checks. The broad syntax grammar has not demonstrated a usable generated layout. A restricted grammar selected from predefined plans; this demonstrates constrained serving but is not proof of general text-to-plan capability. Spatial checks subsequently found disconnected rooms in the original sample. The displayed handcrafted fixture was corrected; historical model outputs were preserved. Backend persistence, accounts, automation, deployment, and final experiment results are not complete.

Before submission: confirm the required format, original Task 1 wording, required prompt/response evidence, student identifiers, and whether the teacher requires a PDF or screenshots.
