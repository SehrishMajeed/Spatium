# Progress log

- Persistence readiness and system status (2026-11-26): Added development-only `/api/generations` history and `/api/health` readiness routes, MongoDB connection reuse, generation indexes, configured database-name support, Mongo-first history with immutable local fallback, workspace history restore/sync, and visible inference/storage status. No MongoDB URI is configured, so live Atlas insert/read remains unverified and the current measured storage status is `local-only`. Verification: `pnpm test` (22 passed, 1 opt-in local AI test skipped), `pnpm lint` (0 errors, 0 warnings), `pnpm tsc --noEmit` (passed), `pnpm build` (passed, 9/9 static/API routes generated), `git diff --check` (passed), and live HTTP 200 responses from `/`, `/api/health`, and `/api/generations` after restarting the stale development server. Visual browser automation remains unavailable in this session.

- CAD-inspired motion & viewer controls (2026-11-26): Added CAD drafting grid, 1-based hover coordinate HUD, zoom controls (`75%`–`200%`), and reduced-motion-safe SVG wall-trace / label-reveal animations to `FloorPlanSvg.tsx`. Added zoom controls (`80%`–`180%`), hover coordinate HUD, and animated isometric view transitions to `RoomModel.tsx`. Verification: `pnpm test` (17 passed, 1 skipped), `pnpm lint` (0 errors, 0 warnings), `pnpm tsc --noEmit` (passed), `pnpm build` (passed, 7/7 static pages generated), and live HTTP 200 responses for `/`, `/studio`, and `/research` on port 3160. Visual browser automation remains unverified because the browser-control host is unavailable in this session.

- Engineering & UI/UX overhaul (2026-11-26): Extracted local `llama.cpp` client (`lib/ai/llama-client.ts`) and immutable generation store (`lib/database/generation-store.ts`) out of `app/api/plan/route.ts`, and added `.env.example`. Modularized `components/Workspace.tsx` into `AttemptSidebar`, `PlanCanvas`, and `PlanInspector` with `types/workspace.ts`, enhanced `RoomModel` with room/door labels and orientation controls, updated `SiteNav` and `/research` copy/links, and consolidated `app/workspace.css` without legacy `brief.css` overrides. Updated `README.md` and `docs/ARCHITECTURE.md` to reflect Milestones 0–3 accurately. Verification: `pnpm test` (17 passed, 1 opt-in local AI test skipped), `pnpm lint` (0 errors, 0 warnings), `pnpm tsc --noEmit` (passed), and `pnpm build` (passed, 7/7 static pages generated).

- Overhaul audit recorded in OVERHAUL_AUDIT.md. Foundation source diagnostics now highlight arbitrary unsupported cells with one-based locations, allowed symbols and contextual guidance in both viewers. Browser verified the intentional X fixture. Fifteen tests, lint, typecheck and production build passed with one opt-in inference test skipped. Full responsive and backend-hardening audits remain pending.

- Verified free-text generation through the local homepage with “make my home with two rooms and one kitchen”. The local model's original attempt is preserved. A separately labeled room-list concept passed spatial and count checks and appeared in both views. Generic “rooms” in a simple list are interpreted as bedrooms. Configure MONGODB_URI to store attempts in MongoDB. Without it, development attempts are written once under .local-ai/generations. The route runs in development only.

- Studio opens in 3D and supports rotation, 2D and raw inspection. Added the licensed PaTeX source and upstream blueprint reference. Browser checks verified the default model, rotation control and visible reference. Updated the navigation mark and favicon. The local Rust linker remains pending for regeneration of pilot PNGs.

- Homepage now accepts a residential design brief and carries it into Studio. The sample study offers a rotating isometric cutaway. Browser checks exercised rotation and submission of custom text. Unit tests passed (12, one opt-in inference test skipped).

## 2026-11-25 — Project bootstrap and Milestone 1

### Completed

- Read the complete 114-line master specification before implementation.
- Confirmed that the workspace contained no existing project files.
- Checked the local toolchain: Node 26.4.0, npm 11.17.0, pnpm 11.17.0, Git 2.53.0, Docker 29.7.2, Python 3.14.4, and .NET 10.0.401.
- Searched the Desktop tree for named academic sources. Only copies of the master specification were found; the teacher's original document, screenshots, and renderer source remain unavailable.
- Scaffolded Next.js 16.4.6, React 19.3.0, TypeScript, Tailwind CSS 4.3.3, and ESLint.
- Added the 15 × 9 representation contract, valid/invalid fixtures, Unicode-safe parser, canonical floor-plan type, SVG renderer, responsive prototype UI, and parser tests.
- Added repository guidance, architecture, research boundaries, checklist, decision log, and progress log.

### Verification

- `pnpm test`: passed, 1 test file and 6 tests.
- `pnpm lint`: passed with no reported errors.
- `pnpm tsc --noEmit`: passed.
- `pnpm build`: passed with the supported webpack builder; the default Turbopack builder crashed while spawning its CSS worker in this Windows/OneDrive environment.
- Live development server: returned HTTP 200 with 24,791 bytes.
- Browser verification: the home page loaded with the valid 15 × 9 fixture, 2D view, parser report, and frozen-contract content visible.

### Known blockers and non-claims

- Follow-up verification on 2026-11-25 used Node 26.4.0 and pnpm 11.17.0. In Chrome the production viewer opened the handcrafted SVG, switched to the raw grid, and blocked the invalid sample with an error at row 5, column 8. Removed hardcoded room and entrance findings from the syntax report.
- [Milestone 1 Stitch design project](https://stitch.withgoogle.com/projects/13444924167310879886) explores the sample viewer and report before further implementation.

- Teacher approval/rubric/course-source compliance has not been verified.
- The primary paper has not yet been studied section by section in this repository.
- Friend's renderer cannot be integrated or distributed until source, contract, permission, and license are supplied.
- No AI generation, GBNF decoding, spatial validation, MongoDB, auth, n8n, deployment, or research results exist yet.

### Pilot viewer design review

- Refined the existing [Stitch viewer](https://stitch.withgoogle.com/projects/13444924167310879886?node-id=4a37216847044355b0dd4bbc106086db) using the handcrafted samples. Corrected the generated draft's eight-row grid and unsupported topology findings.
- Visually inspected the revised design at 1280 and 390 pixels. The report sits beside the canvas on desktop and immediately below it on mobile. In Chrome, selecting the invalid sample exposed a blocked state with direct access to the raw grid and the highlighted X at row 5, column 8.
- Design submitted for owner review. Applying the design to the Next.js frontend is pending approval.

### Original homepage hero

- The owner selected the original homepage direction. Replaced the decorative hero linework with the parsed four-room sample and shared SVG renderer. The hero drawing and interactive viewer have independent accessible labels.
- Verified with `pnpm test` (6 passed), `pnpm lint`, `pnpm tsc --noEmit`, and `pnpm build`. Checked the prerendered homepage for the hero SVG, all four room titles, and sample caption.

### Integrated homepage and explorer

- Consolidated the hero and sample viewer into one interactive plan. Restored the outlined background boxes, labeled rooms in plain language, and moved grid checks and research context into disclosures.
- Six tests, lint, typecheck, and production build passed. In Chrome, selected the invalid sample, opened the raw grid from the blocked state, confirmed the X, and returned to the valid 2D drawing. Desktop appearance inspected; mobile appearance and first-time user comprehension await review.

### Plan studio and motion

- Added a dedicated sample workspace at `/studio` with a library, shared viewer and grid inspector. The homepage links directly to the studio. Added a brief SVG wall trace, room-label reveal and error highlight.
- Verified six parser tests, lint, typecheck and production build. In Chrome, switched to the invalid sample, inspected its raw grid, and restored the valid drawing. Chrome computed the compiled wall animation as `trace-wall` under standard motion and `none` under reduced motion.

### Product identity and research walkthrough

- Added shared navigation and a research page, removed repeating textures, and applied forest green and ivory across the overview, studio and research pages. The homepage walks through a brief, the canonical grid and the invalid fixture. Scroll-linked text fades are enabled only with browser support and standard motion preferences.
- Checked the walkthrough in desktop Chrome. Primary text contrast is 14.15:1. Six parser tests, lint, typecheck and the three-route production build passed. First-time user comprehension still needs an observed user test.
### Graphite and blueprint identity

- Replaced the green palette and the homepage control panel with an architectural presentation sheet using the shared real sample. The two-bedroom brief is labeled as a future generation example.
- Six tests, lint, typecheck and production build passed. Visually inspected the homepage in desktop Chrome.

### Frontend baseline verification and local AI setup

- Completed the pending production build and responsive checks at 390, 768 and 1440 pixels for Overview, Studio and Research. Verified no horizontal overflow, the invalid-grid flow, and reduced-motion behavior on the phone viewport.
- Inspected hardware and downloaded the official llama.cpp CPU runtime. Added an opt-in paired inference test and the 15 × 9 GBNF grammar. Model download and inference evidence are tracked in the local AI feasibility log.

- Model checksum verified. Ran two development prompt variants in both modes, with paired seed 42. All four inference calls completed. Both constrained attempts passed syntax and both normal attempts failed syntax. Manual inspection found unusable layouts in every attempt. Raw outputs are retained under data/feasibility; timings and limitations are documented in LOCAL_AI.md.
- Friend clarified that PaTeX lacked the working renderer and offered a CLI run guide. That guide remains pending. Local inference testing proceeded independently.
- Final verification: `pnpm test` passed six parser tests (the opt-in inference test is skipped during ordinary runs); `pnpm lint`, `pnpm tsc --noEmit`, and `git diff --check` passed. Both explicitly enabled paired inference runs passed their transport checks, which does not mean their generated plans were usable. Stopped the local inference server after collecting evidence.

### PaTeX source and pilot adapter

- Inspected PaTeX commit `8afd91ad764ca732df470b017d999da31b5feb1b`. The Rust CLI, 31 × 15 example, expected screenshots, golden tests, Apache-2.0 license and requested attribution are present. The CLI uses `.` for floor and doorway cells, while Spatium uses `D` and spaces. Documented a display-only adapter for the handcrafted fixture in `PATEX.md`.
- Added a Studio isometric view guarded by the presence of an actually rendered sample PNG. The image is not yet present; the tab remains hidden. Rustup installation encountered a partial MSVC install, then an isolated GNU install was started using existing GCC. PaTeX tests and image generation remain to be verified. Ordinary tests, lint and typecheck passed. A sandboxed production build compiled but hit `EPERM` creating a Next.js cache directory; production build will be retried with filesystem access after rendering.
- Final environment outcome: MSVC `rustc` installed, but `cargo test` failed because `link.exe` is absent. Two Rustup GNU attempts stalled while downloading the compiler; MSYS2's Rust package download failed across its mirrors. No PaTeX binary or PNG was generated. The Studio guards the tab accordingly. The production build passed with filesystem access. Ordinary tests (six passed, opt-in AI test skipped), lint, typecheck, and `git diff --check` passed. PaTeX golden tests and browser inspection of its rendered image remain pending.

### Milestone 2 local generation acceptance

- Added an explicitly development-only topology grammar with two complete 15 × 9 choices for the one-bedroom prompt. In the paired run, normal decoding returned a 22-column invalid plan in 4.728 seconds. Constrained decoding returned a parser-valid four-room plan with internal doors and a boundary entrance into the living room in 5.089 seconds.
- Preserved the successful raw pair under `data/feasibility/2026-11-25T15-56-02.301Z/` and retained two preceding loopback connection failures. The result proves local callability and renderability only; it does not establish generalization or independent spatial validity. Milestone 2 acceptance is complete. Await owner approval before starting deterministic validation in Milestone 3.

### Milestone 3 validation started

### Task 1 draft and Studio clarity — 2026-11-26

- Prepared `TASK_1_DRAFT.md` from the master specification using Prompt Engineering Architect. The original teacher instructions are unavailable; the owner confirmed they are not added yet. This is a draft, not a verified teacher-compliant submission or reconstructed prompt transcript.
- Reviewed Material app-bar and desktop-component guidance. Added Studio context, explicit prototype status, clearer view controls, and a download action that exports the exact sample grid without trimming whitespace. Search was not added to the two-item sample library.
- Verification: 12 tests passed (opt-in inference skipped), lint and typecheck passed. In the local browser, confirmed the new context and toolbar, switched to Raw grid, then returned to 2D plan. Download handler uses the unchanged source string; file download and responsive visual checks remain to be exercised.

- Owner approved moving forward and requested a visible local preview. Started Next.js on `http://127.0.0.1:3160` and opened the Studio in the in-app browser. Chrome's extension could not reach the loopback port; the in-app browser could.
- Implemented initial deterministic wall, door, entrance, enclosure, access, and room-count checks. The validator found the original sample's bathroom and kitchen inaccessible. Added two internal doors to the handcrafted fixture; retained all prior raw AI outputs unchanged. The Studio now reports syntax, spatial, and room-count results separately. Twelve unit tests passed; lint and TypeScript checks passed. Remaining Milestone 3 rules are tracked in the checklist.

### Shared-chat alignment and rendering gate — 2026-11-26

- Read the shared Research Project Plan in the browser and recorded its product journey, architecture, optional features, and current implementation gaps in `REFERENCE_ALIGNMENT.md`. Preserved the adopted Spatium identity and immutable evaluation outputs.
- Added an inaccessible-room sample and required spatial validity before Studio 2D/isometric rendering. Failed samples retain raw inspection and export. Reused the new fixture in the existing validator regression test.
- Corrected the checklist: the narrow topology run proves local constrained callability and syntax only; usable-plan generation is not complete. No raw experiment records were edited.
- Verification: `pnpm test` passed 12 tests, with 1 opt-in inference test skipped; `pnpm lint`, `pnpm tsc --noEmit`, `pnpm build`, and `git diff --check` passed. Browser verified valid drawing, inaccessible-room block with two coordinate-bearing findings, raw inspection, X-character block, and recovery to valid drawing at http://127.0.0.1:3160/studio.
- This completes the rendering-gate change, not the whole validation milestone. Remaining validator semantics, live generation UI, persistence/accounts, automation, and PaTeX execution remain tracked. No deployment or push performed in this change.

### Product workspace and integration boundary — 2026-11-26

- Replaced the fragmented prototype entry point with one responsive workspace: brief input and immutable attempt history on the left, paired generation evidence and 2D/isometric/raw views in the center, and validation findings on the right. Mobile collapses these sections into the same reading order.
- Added cell-level selection and comparison highlights so a user can see the exact coordinate where a normal and constrained output diverge. Invalid syntax and spatial findings remain inspectable rather than being rendered as success.
- Added `.env.example` and `docs/INTEGRATIONS.md`. Local llama.cpp requires no hosted API key; MongoDB is an optional mirror after local JSON capture; n8n secrets are reserved for the later protected workflow. `.env.local` remains ignored.
- The 13forge proof portal was inspected as a visual reference. Adopted its proof-first hierarchy (one primary action, replay/evidence separation, explicit status) without copying its domain or presenting unsupported claims.

### Authentication and CRUD milestone — 2026-12-19

- Added credential registration/login/logout with scrypt password hashing, opaque HttpOnly session cookies, and a protected dashboard. Passwords and session tokens are never returned to the browser.
- Added owner-scoped REST CRUD for projects and saved plans: list/create plus PATCH/DELETE by ID. Research generations remain immutable and are not edited by personal CRUD operations.
- Added four application collections/repositories: `users`, `sessions`, `projects`, and `plans`. MongoDB is used when `MONGODB_URI` is configured; a local JSON adapter keeps the development flow testable without a secret.
- Browser verified registration redirect to `/dashboard` and project creation. Automated verification: 24 tests passed, 1 opt-in test skipped; lint, typecheck, build, and diff checks passed.
- Live Atlas connectivity and deployment are not claimed because no MongoDB URI was supplied in this environment.

## 2026-12-19 — Live local accounts and four tables

- Installed Compass 1.54.1 with WinGet and connected to loopback port 27019. Verified all four collections in Compass. Observed a disposable project created through the API, its updated title and the empty collection after DELETE. Removed the synthetic account.
- Repeated the local two-account verification successfully. Added an explicit Atlas demo mode. Local URI rejected by the Atlas guard as expected. Scoped ESLint passed. Atlas authentication pending.

- Verified the official Windows MongoDB Community 8.0.20 archive checksum. Configured ignored local settings and persistent data outside the repository. No automatic JSON migration.
- Ran `node --env-file=.env.local scripts/verify-mongo.mjs`. Verified invalid registration, duplicate detection, hashed storage, password checks, signed receipt, account isolation, direct create/update/delete readback for projects, plans, briefs and notes, pagination and session revocation.
- Computer Use verified registration to login to dashboard, project creation, edit and delete across reloads, zero count, logout and signed-out redirect. Checked mobile project controls at 390px and desktop layout. Resolved a CSS loader conflict and prerender warning. Continuous scrolling and studio copy saving still need dedicated interaction checks.
- `pnpm test` passed 24 with one opt-in inference run skipped. `pnpm build` produced 11 pages. Typechecking during build raced generated files. Standalone `pnpm tsc --noEmit` and `pnpm lint` passed. See CLASS_DEMO.md for restart and evaluation steps.

## 2026-12-19 — Local automation and assignment evidence

- Published two protected loopback n8n workflows. Missing key returned 403 and invalid authenticated input returned 400 on both. See AUTOMATION.md for restart and verification commands.
- The signed-in Studio smoke check preserved a constrained result in MongoDB and verified private history. It took 6361 ms and passed syntax but failed spatial checks. The same run verified all four CRUD resources and revocation.
- Paired development check at seed 42 recorded normal 4239 ms (invalid syntax) and constrained 5161 ms (valid syntax, requested counts matched). Neither passed spatial checks. These observations are excluded from final results.
- `pnpm test` passed 26 with two opt-in checks skipped. The live workflow check passed separately. Lint, TypeScript and production build passed. Generated and reopened the two-page Task 1 planning PDF. See AWD_ASSIGNMENTS.md for the distinction between reported completion and verified evidence.
- Follow-up smoke testing found a live n8n response issue. The protected webhook returned 403 without its header and 400 for malformed authenticated input, but the valid production response body was empty. Keep n8n marked partial until the Respond to Webhook node is corrected and a raw completion is read back.
- Atlas free-cluster creation reached deployment, but the browser session expired before a connection string, database user or IP rule could be verified. No Atlas URI or credential was written.

## 2026-12-20 — Studio generation and recovery

- Baseline showed two rejected grids before a usable draft. Workspace, PlanCanvas, PlanInspector and generation-result now separate failed requests, rejected layouts and checked drafts. The plan route and llama client preserve failed evidence. Added a model launcher, regression tests and a mobile preview label fix.
- Browser check at 1280 and 390 px included registration, keyboard login and generation, a deliberate model outage, restart, retry, 3D and 2D review, saving and reload. A development hot-reload hook warning did not recur after refresh. Homepage sample label now fits. Heuristic review only, no first-time user study.
- For “make my home with two rooms and one kitchen”, MongoDB showed a failed request with no validation or concept, then normal 3064 ms (syntax failed) and constrained 5318 ms (syntax passed, spatial failed). The saved plan matched the separate draft and differed from the raw model grid. Development evidence only.
- pnpm test passed 31 with two opt-in skips. pnpm lint, pnpm tsc --noEmit and pnpm build passed. Both live commands in AUTOMATION.md passed, including authenticated n8n completion, history isolation, four CRUD resources and the paired benchmark smoke check.
- Next gate is usable model geometry. Atlas, hosted services and final evaluation remain unverified.

## 2026-12-20 — Frontend quality pass
- HomeBrief, Workspace, AuthPanel and viewer components now carry the description into Studio, show the sample in 3D or 2D and keep raw controls in the source view. Fixed wall seams, obscured labels and switch contrast.
- Browser review at 1280 and 390 px. Compared homepage against ece7a49 (docs/screens). Tested signed-in transfer, two live requests, checked draft, rotation, zoom, reset, source, save and reload. Signed-out transfer and first-time user testing remain unverified.
- pnpm test passed 31 with two opt-in skips. pnpm lint, pnpm tsc --noEmit and pnpm build passed. AI geometry remains unresolved.

## Studio workspace review
Verified paired generation, room-count draft, 2D, isometric and raw controls at desktop and phone widths. See docs/screens/studio-*.jpg. pnpm test passed 31 with two skipped. Lint, typecheck and build passed. Single-mode UI runs remain unverified.

### Submission runtime verification, 21 December 2026

The submission checkout used an existing CPU runtime and full GGUF from the adjacent checkout. The portable Node 22 n8n instance was already running. An unauthenticated Studio webhook call returned 403. The authenticated Studio API returned a grid in 5302 ms, persisted it in Atlas and restricted its history to the owner. The grid passed syntax and failed spatial validation. Direct and workflow live tests passed independently. The default suite passed 44 tests with two opt-in tests skipped. TypeScript and the production build passed. ESLint reported four warnings in the modernize tooling and zero errors.

The two-account Atlas verifier passed registration validation, password hash storage, duplicate prevention, login receipt verification, all four CRUD tables, ownership, pagination and session revocation. Browser checks verified the handcrafted sample in 2D and 3D and all three news navigation modes. Vercel returned live articles and rejected anonymous private API access. Browser registration, dashboard login, project CRUD and logout passed on Vercel. Hosted inference remains offline.

The browser demo exposed a startup race: history restoration overwrote text entered while the request was pending. Studio now preserves the typed brief. A repeated local browser submission received HTTP 200 with a real grid and a matching Atlas generation record. Browser logout passed.

## 2026-12-22 — Backend reliability repair

Owner authorized an audit of the submission checkout. Added a recoverable page error boundary, global account Mongo connection reuse and bounded pools, generation failed-client cleanup, NewsAPI timeout, and unprovisioned Linux service templates. See BACKEND_RELIABILITY.md for exact evidence and outstanding gates. Unit tests 45 passed/2 skipped; lint passed with four existing tooling warnings; build and typecheck passed. Dedicated Atlas demo integration passed authentication, four-resource CRUD/isolation, pagination and revocation. Initial workflow smoke failed and evidence was preserved. Production remains offline; no deployment or purchase performed.

Follow-up: owner requires no paid services. No provider provisioned. Fixed authenticated production history access and sanitized its outage responses; tightened hosted transport enablement. Regression: 46 tests passed, 2 skipped; build/lint passed (same pre-existing warnings). Live paired n8n smoke passed with genuine but spatially invalid results. A later dev-server registration attempt returned 503; documented separately rather than hiding the failed run.
