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
