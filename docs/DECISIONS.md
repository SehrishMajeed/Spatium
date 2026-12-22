# Decision log

## D-001 — Milestone 1 is the first implementation boundary

- Date: 2026-11-25
- Status: accepted
- Decision: implement only the representation, fixtures, parser, and SVG prototype before AI or infrastructure.
- Reason: the master specification explicitly defines this acceptance gate; all later systems depend on the representation.

## D-002 — Pilot grid is 15 × 9

- Date: 2026-11-25
- Status: accepted for pilot
- Decision: start with the smaller candidate dimensions and a fixed Unicode symbol set documented in `REPRESENTATION.md`.
- Reason: it is large enough to exercise multiple rooms and doors while remaining practical for early parser, grammar, and local-model tests. The 31 × 15 target is not assumed feasible.

## D-003 — Parser and spatial validator stay separate

- Date: 2026-11-25
- Status: accepted
- Decision: Milestone 1 parsing checks syntax only. Topology and user requirements will be independent statuses in Milestone 3.
- Reason: a dimensionally valid grid can still be spatially wrong; combining them would create misleading success claims.

## D-004 — Repository package manager is pnpm

- Date: 2026-11-25
- Status: accepted
- Decision: record pnpm 11.17.0 as the package manager.
- Reason: npm 11.17.0 blocked the generated scaffold due to a user-level script-approval configuration; a project-local `allowScripts` policy is retained as defense in depth.

## D-005 — GitHub repository defaults to private

- Date: 2026-11-25
- Status: accepted pending owner change
- Decision: create a private repository for the first push.
- Reason: academic-source availability, renderer licensing/permission, and public-release decisions remain unresolved. Visibility can be changed later by the owner.

## D-006 — Production builds use the supported webpack builder

- Date: 2026-11-25
- Status: accepted for the current development environment
- Decision: run `next build --webpack` through `pnpm build` while keeping Turbopack available for development.
- Reason: Next.js 16.4.6 Turbopack crashed while spawning its CSS worker on this Windows/OneDrive workspace. The webpack production build completed successfully, including compilation, TypeScript checking, static-page generation, and trace collection.
## Visual direction — graphite, drafting paper and blue

The owner rejected the forest-green direction. Use a neutral graphite canvas, warm paper for plan geometry, and pale blue for primary actions and emphasis. The overview introduces the intended brief-to-grid-to-isometric product; the studio owns the working sample controls.

## Local CPU feasibility candidate

Begin with Qwen2.5-1.5B-Instruct Q4_K_M on llama.cpp b12359. The machine has six CPU cores and about 16 GB RAM. Keep the existing 15 × 9 contract and test both modes using the same prompt and settings. The owner authorized this milestone on 2026-11-25.

## D-007 — Preserve evaluated generations; defer editing

- Date: 2026-11-25
- Status: accepted
- Decision: generation outputs used for evaluation remain immutable. User editing is a separate product capability, considered only after generation feasibility and deterministic validation.
- Reason: editing or automatic repair before primary evaluation would alter the model's raw output and compromise a fair comparison. Any later edits should create a derived version linked to the immutable generation.

## D-008 — Research core first; workspace features later

- Date: 2026-11-25
- Status: accepted direction; details deferred
- Decision: research preparation and controlled generation comparison remain the primary deliverable. CRM-like organization features (projects, saved designs, history, dashboard) may be added later if they support the design workflow and fit the remaining time. They do not expand the research scope or change benchmark records.
- Reason: the user values a complete product experience, while keeping the research question and semester scope intact.

## D-009 — Narrow topology grammar is development evidence only

- Date: 2026-11-25
- Status: accepted for Milestone 2 feasibility
- Decision: use `pilot-topology-dev.gbnf` only to prove that the local model service can return a complete renderable plan. Keep `pilot.gbnf` as the broad dimension-and-character baseline and do not use the narrow grammar in the final benchmark.
- Reason: the broad grammar guarantees syntax dimensions but cannot guarantee topology. The narrow grammar satisfies the feasibility gate while making its limited choice set explicit; using it as final research evidence would overstate generalization.

## D-010 — Connect the handcrafted pilot rooms

- Date: 2026-11-25
- Status: accepted for the sample fixture
- Decision: add a door in each segment of the pilot's center wall so the bathroom and kitchen are reachable from the boundary entrance. Keep the initial AI output records unchanged.
- Reason: the first spatial validator exposed that the old sample passed syntax but sealed two rooms. A displayed example should satisfy the same access rules that generated plans will face.

## D-011 — Shared reference and rendering eligibility

- Date: 2026-11-26
- Decision: retain the shared chat's describe/generate/validate/view/compare/save journey as product context; follow the current master specification and milestone boundaries. See `REFERENCE_ALIGNMENT.md`.
- Decision: both 2D and optional isometric Studio views require syntax and spatial validity. Raw inspection/export remain available for failures. Room-count agreement alone cannot authorize rendering.
- Reason: the original sample demonstrates that legal characters can still describe inaccessible rooms. The shared chat describes planned architecture, not verified backend implementation.

## D-013 — Keep MongoDB optional and defer n8n / hosted AI keys

- Date: 2026-11-26
- Status: accepted
- Decision: keep MongoDB strictly as an optional evidence mirror (`MONGODB_URI`) alongside immutable local `.local-ai/generations/*.json` records, and do not introduce n8n or hosted AI API keys until the protected generation workflow is ready.
- Reason: prevents compromising the local controlled research evaluation boundary and avoids premature infrastructure or external secrets before the protected workflow milestone.

## D-012 — Local-first generation with optional Mongo mirror

- Date: 2026-11-26
- Status: accepted for the current prototype
- Decision: capture every generation attempt immutably to local JSON first. If `MONGODB_URI` is configured, mirror the same record to `MONGODB_DB.generations`; a mirror failure must not erase or rewrite local evidence.
- Reason: the research evaluation needs deterministic raw outputs even when a network database is unavailable. This also avoids pretending that an API key or n8n workflow is required before those milestones are implemented.

## D-013 — Separate account CRUD from immutable research evidence

- Date: 2026-12-19
- Status: accepted for the teacher CRUD milestone
- Decision: user-owned projects and saved plans are editable through authenticated REST endpoints; generation attempts remain append-only evidence. Account sessions use hashed opaque tokens in an HttpOnly cookie, and passwords use Node scrypt hashing.
- Reason: the teacher requires update/delete CRUD and protected access, while the research methodology requires raw generation outputs to remain unchanged for evaluation.

## D-014 — Local MongoDB account boundary (2026-12-19)

Accounts now require MongoDB. Local JSON accounts remain untouched and are never an authentication fallback. A short-lived signed JWT in localStorage records login for the course. Only the revocable HttpOnly cookie grants access. Four editable collections are separate from immutable evidence. History filters by owner, including on local fallback. Legacy unowned results stay on disk and out of account views. MongoDB listens only on loopback for this local demo.

## D-015 — Local n8n transport (2026-12-19)

The authenticated Next.js route owns the prompt, validation and persistence. n8n checks its separate server credential and dispatches fixed, bounded inference requests. The benchmark runner uses the same code through a separate protected webhook. Disable execution payload retention and retries to keep one immutable source of evidence. Keep hosted access separate from local classroom checks.

## D-016 — Studio results and failed requests (2026-12-20)

Prefer a spatially valid AI layout that passes available room-count checks. A separately labeled, checked room-list draft may open when completed layouts fail. Never create a draft for a failed request. Keep empty output verbatim as failed evidence and skip validation. Studio stops after a request failure and retains the brief. Benchmark pairing and evaluation remain independent of display selection.

## D-017 — Brief handoff
Keep the pending description in tab session storage until Studio consumes it. Generation requires a separate explicit action. Keep sample and AI results distinct.

Studio defaults to paired generation. Single-mode exploration does not change benchmark orchestration. Request times measure browser round trips. Zoom stays beside each drawing for independent comparison.

Reuse the classroom model directory via SPATIUM_LOCAL_AI_DIR when a second checkout lacks its runtime. Keep the original model settings, private webhook and loopback listeners. The Atlas Studio smoke check is restricted to the explicit demo database and synthetic accounts.

## 2026-12-22 — Persistent backend proposal

Keep research settings and current UI unchanged. Use bounded database pools and a recoverable error boundary without treating database failures as anonymous sessions. Prepare systemd/Caddy templates for existing llama.cpp/n8n on a permanent VPS; keep editor and inference private. Hosting and Atlas static-egress choice remain pending owner approval. No permanent unrestricted Atlas allowlist, Quick Tunnel replacement, external deployment or spending was performed. See BACKEND_RELIABILITY.md.

Owner follow-up: no personal spending, paid services or purchases. Evaluate free resources only; Oracle Always Free is conditional on access/capacity/card verification, not an approved signup. Production history should require an authenticated owner, not development mode or working inference.
