# Product audit and foundation milestone

## Current product

Spatium helps a residential-plan researcher inspect whether a generated grid forms connected rooms. The painful moment is a plausible-looking drawing with invalid symbols or inaccessible spaces. Today the alternative is manual grid inspection. Its product thesis is to connect a description, the exact generated source, and deterministic findings to an inspectable floor plan.

## Architecture and working paths

Next.js App Router, React state local to each viewer, TypeScript, Tailwind plus global CSS, pnpm and Vitest. Home calls the development-only generation route. That route calls local llama.cpp and writes immutable attempts to local files or MongoDB when configured. Studio loads three fixtures. The parser defines a 15 by 9 Unicode grid. Validation checks wall connections, enclosure, access and room counts. SVG supplies both the 2D drawing and the projected block model. PaTeX is a separately vendored Rust CLI with its license and golden fixtures.

Preserve source capture, parser evidence, rendering eligibility, raw export, paired research records and the local inference boundary.

## Findings ranked by impact

1. Local inference can fail spatial and room-count checks. The room-list fallback is a deterministic strip layout with at most four rooms. It cannot establish the research model's success.
2. Arbitrary requirements such as daylight and windows have no implemented verification semantics. Simple counts are the only extracted requirements.
3. Home and Studio have separate state. Studio currently earns its place as a fixture inspector, while a saved-generation workspace remains to be built.
4. Syntax failures hide the relevant cell behind a view switch. Highlighting is hard-coded to X. Foundation change adds shared source diagnostics for any unsupported Unicode cell.
5. The 3D view is an SVG projection with four camera orientations. It has no WebGL scene, orbit, selection, physical dimensions or linked region inspector.
6. CSS contains accumulated overrides and legacy landing styles. BriefToPlan and SpatialShowcase are retained components with no active route consumer.
7. The request size check trusts Content-Length. The busy flag is process-local. Production generation is disabled. Storage failures can prevent recording an attempt. These require backend hardening before release.

## Drawing-blocked diagnosis

X is intentionally present in the invalid fixture at one-based row 5, column 8. It is absent from the canonical alphabet and grammar. No alias meaning is specified. Accepting or normalizing it would change evaluation semantics. Source cells can be shown safely, while successful geometry rendering continues to require complete syntax and spatial checks.

Foundation implementation shows all unsupported cells inline, coordinates, the canonical alphabet, and contextual replacement guidance. Source inspection is read-only. A wall junction is appropriate only if the intended structure requires it.

## Assets and dependencies

The original icon is app/icon.svg. FloorPlanSvg and RoomModel generate geometry. PaTeX includes two-bedroom standard and blueprint PNGs. Reuse these with their existing license. No new renderer or image dependency is needed for foundation work.

No paid API key is needed for current local generation. MONGODB_URI is optional and enables MongoDB storage. It has no verified live database connection in this checkout. Local llama.cpp listens on port 8087. PaTeX CLI regeneration still requires a working Rust linker.

## Visual direction and next milestones

The useful reference pattern is cross-highlighting an error and its corresponding entity, as documented in Onshape's error indicators. https://cad.onshape.com/help/Content/Home/error_indicators.htm

- Foundation now covers source diagnostics and regression checks. Full backend security and responsive audits remain open.
- Product shell next consolidates Home and Studio around a selected generation.
- Studio then loads an actual saved attempt with input, findings and export.
- 2D inspection adds selected room and source coordinates.
- 3D adds camera framing and linked selection after the same room model is established.
- Comparison shows raw paired attempts and measured differences.
- Release requires complete validation, responsive and keyboard checks, backend hardening and approved deployment.

Defer editing, variables, dependency graphs and transform gizmos until supported by the representation and approved research workflow. These features have no current computational engine to expose.
