# Architecture

## Active workspace & local AI pipeline (Milestones 1–3)

```text
Browser Workspace (components/Workspace.tsx)
  ├── AttemptSidebar  ──→ prompt brief, canonical fixtures, local history
  ├── PlanCanvas      ──→ Isometric 3D (RoomModel), 2D SVG (FloorPlanSvg), Source Grid (GridDiagnostics)
  └── PlanInspector   ──→ syntax, spatial, and room-count findings + cell inspector
        │
        ▼ POST /api/plan (development-only guard + bounded 12 KB JSON reader)
  ├── lib/ai/llama-client.ts        ──→ local llama.cpp (:8087) with optional grammars/pilot.gbnf
  ├── lib/spatial/parser.ts         ──→ Unicode-safe 15 × 9 canonical FloorPlan parser
  ├── lib/spatial/validator.ts      ──→ reciprocal walls, doors, entrance, flood-fill enclosure & BFS access
  └── lib/database/generation-store.ts ──→ write-exclusive .local-ai/generations/*.json (+ optional indexed MongoDB mirror)

GET /api/generations ──→ development-only recent immutable evidence with local fallback
GET /api/health      ──→ measured llama.cpp and MongoDB reachability; no credentials returned
```

### Key architectural boundaries

1. **Canonical representation contract (`types/floor-plan.ts`, `lib/spatial/parser.ts`)**:
   All renderers, validators, grammars, and persistence records share one 15 × 9 Unicode grid contract. Meaningful whitespace is never trimmed, and invalid inputs are never silently repaired before evaluation.
2. **Independent validation (`lib/spatial/validator.ts`)**:
   Syntax parsing, spatial topology (wall junctions, door orientation, single boundary entrance, room region segmentation, BFS reachability), and room-count requirements are computed as separate statuses. 2D and 3D renderers are gated on both `syntaxValid` and `spatialValid`.
3. **Separated backend services (`lib/ai/`, `lib/database/`)**:
   `app/api/plan/route.ts` handles HTTP request validation and single-flight concurrency control, delegating inference to `llama-client.ts` and immutable attempt persistence to `generation-store.ts`.

## Planned production path (Milestones 4–9)

```text
Browser → Next.js authenticated API → protected n8n job → private llama.cpp (VPS)
   ↑               ↓                         ↓                    ↓
viewers ← canonical parser/validator ← raw output ← generation metadata
                   ↓
             MongoDB Atlas
```

Slow generation and batch benchmark experiments will use durable job records with status polling rather than long-running serverless requests. Inference endpoints, workflow secrets, and database credentials remain strictly server-side.

## Technology baseline

- **Framework:** Next.js 16.4.6 App Router, React 19.3.0, TypeScript 5, Tailwind CSS 4.3.3, and modular CSS (`globals.css`, `workspace.css`).
- **Package manager:** `pnpm` 11.17.0.
- **Testing & quality:** Vitest 4.0.0 (`pnpm test`), ESLint 9 (`pnpm lint`), TypeScript (`pnpm tsc --noEmit`), and Webpack production build (`pnpm build`).
