# Spatium

**Imagine. Design. Transform.**

Spatium is a research-based spatial intelligence platform that converts natural-language residential descriptions into structured 15 × 9 floor-plan grids, validates them deterministically, visualizes them in 2D and isometric 3D views, and compares **unconstrained LLM decoding** against **GBNF grammar-constrained decoding**.

> **Current status (Milestones 0–3 active):** Implements the frozen 15 × 9 canonical grid contract, Unicode-safe parser, deterministic spatial/connectivity/room-count validator, 2D SVG and isometric 3D viewers with rendering gates, a paired comparison Workspace, and a development-only local `llama.cpp` inference route. Authentication, n8n orchestration, frozen benchmark execution, and external deployment remain upcoming milestones.

---

## Architecture overview

```text
Browser Workspace (/)
  ├── Canonical Fixtures (Valid, Inaccessible, Invalid 'X')
  └── Paired Generation Request (baseline vs. constrained)
        ↓
POST /api/plan (development-only guard + bounded JSON body)
  ├── lib/ai/llama-client.ts ──→ local llama.cpp (:8087) + grammars/pilot.gbnf
  ├── lib/spatial/parser.ts & validator.ts (shared canonical checks)
  └── lib/database/generation-store.ts ──→ .local-ai/generations/*.json (+ optional MongoDB)

GET /api/generations ──→ recent immutable attempts (MongoDB with local fallback)
GET /api/health      ──→ measured local model and storage readiness
```

### Core engineering invariants

- **No silent repair:** Raw model outputs are never trimmed or auto-corrected before parsing and validation.
- **Separated evaluation axes:** Syntax validity, spatial connectivity/accessibility, and room-count requirements are reported independently.
- **Gated rendering:** 2D SVG (`FloorPlanSvg`) and isometric 3D (`RoomModel`) views are blocked whenever syntax or spatial checks fail; failed outputs fall back to coordinate-level `GridDiagnostics` and raw `.txt` export.
- **Paired experiment parity:** Baseline (`normal`) and grammar-constrained (`constrained`) runs share identical prompts, seeds, temperatures, token budgets, and deterministic checks.

---

## Getting started

### Prerequisites

- **Node.js** `20.9+`
- **pnpm** `11.17.0`
- *(Optional, for local AI generation)* A running `llama.cpp` server on `http://127.0.0.1:8087/completion`
- *(Optional, for database mirroring)* A MongoDB connection string

### Local setup

```powershell
pnpm install
pnpm dev
```

Open `http://localhost:3000`:

- Use **Canonical fixtures** in the left sidebar (`Valid 4-room`, `Inaccessible rooms`, `Invalid 'X' cell`) to inspect how syntax, spatial reachability, and rendering gates behave without needing a running LLM server.
- Switch between **Isometric 3D**, **2D plan**, and **Source grid** in the canvas toolbar, or select **Compare with** to diff two grids character-by-character.
- Click any coordinate finding in the **Plan checks** inspector to jump directly to the highlighted cell in the source grid.

### Environment variables

Copy `.env.example` to `.env.local` if you want to customize the local inference endpoint or enable MongoDB mirroring:

```env
LLAMA_CPP_URL=http://127.0.0.1:8087/completion
# MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
```

---

## Verification

```powershell
pnpm test          # Vitest unit tests (parser, validator, room-brief, generation route)
pnpm lint          # ESLint (Next.js + TypeScript rules)
pnpm tsc --noEmit  # Full TypeScript typecheck
pnpm build         # Production build (webpack builder)
```

---

## Project map

- `app/` — Next.js App Router pages (`/`, `/research`, `/api/plan`) and global/workspace CSS tokens.
- `components/workspace/` — Modular workspace UI (`AttemptSidebar`, `PlanCanvas`, `PlanInspector`) orchestrated by `components/Workspace.tsx`.
- `components/visualization/` — Canonical SVG renderers (`FloorPlanSvg` 2D plan and `RoomModel` isometric 3D cutaway).
- `components/prototype/` — `GridDiagnostics` inline source error/diff viewer.
- `lib/spatial/` — Framework-independent canonical `parser.ts`, deterministic `validator.ts`, and `room-brief.ts`.
- `lib/ai/` — Local `llama.cpp` completion client (`llama-client.ts`).
- `lib/database/` — Immutable attempt persistence (`generation-store.ts`).
- `grammars/` — GBNF decoding grammars (`pilot.gbnf` and development fixtures).
- `data/` — Handcrafted canonical fixtures (`sample-plans.ts`) and feasibility artifacts.
- `types/` — Shared `FloorPlan`, `ValidationResult`, and `Attempt` TypeScript contracts.
- `tests/` — Vitest unit test suites.
- `vendor/patex/` — Vendored Apache-2.0 PaTeX Rust CLI reference.
- `docs/` — Master specification, architecture, checklist, decisions, and progress logs.

---

## Research boundary & attribution

- **Scope:** Single-storey conceptual residential floor plans only. Not CAD, structural engineering, or building-code certification.
- **Academic inspiration:** Inspired by Kaede Shiohara and Toshihiko Yamasaki, *Unified Vector Floorplan Generation via Markup Representation* (IEEE/CVF CVPR 2026); this project is a simplified research adaptation, not a reproduction of their trained model or FML grammar.
- **Documentation:** Read `AGENTS.md` and `docs/MASTER_SPEC.md` before substantial work, and check `docs/IMPLEMENTATION_CHECKLIST.md` for verified milestone status.
