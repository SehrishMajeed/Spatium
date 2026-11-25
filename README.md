# Spatium

Spatium is a research-based spatial intelligence platform that aims to turn natural-language descriptions into structured single-storey residential floor-plan concepts, visualize them, validate them, and compare normal LLM decoding with grammar-constrained decoding.

This repository currently contains **Milestone 1 only**: a frozen 15 × 9 pilot representation, handcrafted fixtures, a Unicode-safe parser, a typed canonical model, and an SVG 2D prototype. It does not yet contain AI inference, spatial validation, MongoDB, authentication, n8n workflows, experiments, or deployment.

## Start locally

Requirements: Node.js 20.9+ and pnpm 11.17.0.

```powershell
pnpm install
pnpm dev
```

Open `http://localhost:3000`. Use the fixture selector to compare a valid plan with an invalid-character example, and switch between the SVG and raw-grid views.

## Verify

```powershell
pnpm test
pnpm lint
pnpm build
```

## Project map

- `app/` — Next.js UI and global design tokens.
- `components/prototype/` — interactive first-milestone prototype.
- `components/visualization/` — SVG adapter for canonical floor plans.
- `lib/spatial/` — framework-independent parser; later shared validation modules belong here.
- `data/` — handcrafted fixtures; frozen benchmark data will be separate.
- `types/` — representation and result types.
- `tests/` — unit tests.
- `docs/MASTER_SPEC.md` — primary project specification.
- `docs/IMPLEMENTATION_CHECKLIST.md` — milestone gates and honest status.
- `docs/PROGRESS.md` and `docs/DECISIONS.md` — durable implementation context.

Read `AGENTS.md` and `docs/MASTER_SPEC.md` before substantial work. Complete and verify one milestone at a time, then obtain owner approval before starting the next.

## Research boundary

The semester prototype is not professional CAD, structural engineering, or building-code certification. It is a simplified research adaptation inspired by Kaede Shiohara and Toshihiko Yamasaki's *Unified Vector Floorplan Generation via Markup Representation* (CVPR 2026); it is not an exact reproduction of their trained model or FML grammar.
