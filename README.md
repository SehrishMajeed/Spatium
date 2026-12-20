# Spatium

**Describe your home. AI creates a floor plan you can explore.**

Spatium turns a plain-English description of a single-storey home into a structured floor plan, automatically checks whether walls, doors, and rooms actually connect, and lets you explore valid layouts in **2D** and **3D**.

It also lets you compare two AI modes side by side: **AI without drawing rules** vs. **AI with drawing rules**.

---

## How it works

```text
1. Describe   →  "One bedroom, one bathroom and one hall."
2. Generate   →  AI drafts a 15 × 9 floor-plan layout (with or without drawing rules)
3. Check      →  Every wall, door, entrance, and room count is verified automatically
4. Explore    →  Valid plans open in interactive 2D and 3D views; invalid ones show the exact issue
5. Compare    →  View both AI attempts side by side with clear pass/fail badges
6. Save       →  Keep your projects, briefs, notes, and verified plans in your private account
```

> **Important honesty rule:** Spatium never hides or silently "fixes" broken AI outputs. If a room is unreachable or a wall is broken, the viewer blocks the 3D render and highlights the exact coordinate so anyone can see why.

---

## What's built right now

- **Homepage (`/`)**: Clear hero, clickable example briefs, and a live 2D/3D sample floor-plan preview.
- **Studio (`/studio`)**: Write a brief, run **AI with drawing rules** vs. **AI without drawing rules**, inspect findings, retry, edit a copy, compare results visually, or load built-in example plans offline.
- **Accounts & Workspace CRUD**: Sign up / sign in (`/register`, `/login`), private dashboard (`/dashboard`), and editable collections for **Projects**, **Saved Plans**, **Briefs**, and **Notes**.
- **Research View (`/research`)**: Explains the methodology, evaluation axes (syntax, spatial validity, room counts), and rendering gate.
- **Automation Transport (n8n-ready)**: Next.js `/api/plan` supports both direct local `llama.cpp` inference and protected n8n webhook transport (`SPATIUM_N8N_ENABLED=1`).
- **Deterministic Validation Engine**: Framework-independent `15 × 9` Unicode parser, spatial/connectivity/door-junction validator, and natural-language room-brief extractor (`lib/spatial/`).

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend & Full-Stack | **Next.js 16.4.6** (App Router), **React 19.3.0**, **TypeScript 5**, **Tailwind CSS 4.3.3** |
| Visualization | Custom **SVG 2D architectural plan** & **Isometric 3D cutaway** renderers (`FloorPlanSvg`, `RoomModel`) |
| AI Inference | Local **`llama.cpp`** server (`Qwen2.5-1.5B-Instruct` GGUF) + **GBNF** grammar constraints |
| Workflow Automation | **n8n** protected webhook transport (optional, configured via env vars) |
| Database & Auth | **MongoDB** (user accounts, sessions, projects, plans, briefs, notes) + local immutable JSON evidence mirror |
| Testing & Tooling | **Vitest 4.1.12**, **ESLint**, **pnpm 11.17.0** |

---

## Quick start (local)

### 1. Install dependencies

```powershell
pnpm install
```

### 2. Optional environment variables

Copy `.env.example` to `.env.local` if you want to connect MongoDB, a custom local AI server, or n8n:

```env
# Optional: local llama.cpp server (no paid API key required)
LLAMA_CPP_URL=http://127.0.0.1:8087/completion

# Optional: MongoDB connection for accounts & saved plans
MONGODB_URI=mongodb://127.0.0.1:27017/spatium

# Optional: protected n8n workflow transport
SPATIUM_N8N_ENABLED=0
SPATIUM_N8N_BASE_URL=http://127.0.0.1:5678
SPATIUM_N8N_KEY=
```

### 3. Run the app

```powershell
pnpm dev
```

Open `http://localhost:3000`. Even without a running AI server, you can explore the interactive 2D/3D sample on the homepage and test the built-in fixtures inside Studio.

---

## Verification commands

```powershell
pnpm vitest run    # Run unit & route regression tests
pnpm tsc --noEmit  # Full TypeScript typecheck
pnpm eslint .      # Lint the codebase
pnpm build         # Production build (webpack builder)
```

---

## Project structure

```text
app/            Pages (/, /studio, /dashboard, /research, /login, /register) & API routes
components/     BrandMark, HomeBrief, Workspace UI, and 2D/3D SVG renderers
lib/spatial/    Canonical 15×9 parser, spatial validator, and room-brief extractor
lib/ai/         Local llama.cpp & protected n8n inference client
lib/auth/       Session cookies, password hashing, and auth helpers
lib/database/   MongoDB & immutable local generation storage
grammars/       GBNF decoding grammars (pilot.gbnf, pilot-topology-dev.gbnf)
tests/          Vitest regression and integration test suites
docs/           Master spec, architecture, decisions, and progress logs
```

---

## Scope & honest limitations

- **Conceptual single-storey plans only** — not CAD, structural engineering, or building-code certification.
- **No paid AI API key required** for local mode (`llama.cpp` runs on your own machine).
- **Remaining deployment/research items**: external hosting (Vercel, MongoDB Atlas, VPS), running the frozen `30 × 3 × 2 = 180` paired benchmark, and checking final compliance against the teacher's original `AWD Projects.docx` rubric.

---

## Research inspiration

Inspired by Kaede Shiohara and Toshihiko Yamasaki, *Unified Vector Floorplan Generation via Markup Representation* (IEEE/CVF CVPR 2026). Spatium is an independent educational adaptation, not a reproduction of their trained model or grammar.
