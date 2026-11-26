# PaTeX renderer adapter

Source: https://github.com/13forge/PaTeX, inspected at commit `8afd91ad764ca732df470b017d999da31b5feb1b` on 2026-11-25. The repository provides Rust source, a CLI, a 31 × 15 example, expected PNGs, and byte-for-byte golden tests. Its declared license is Apache-2.0. Credit required by its README: **Isometric rendering by PaTeX (13Forge), https://github.com/13forge/PaTeX, Apache-2.0.**

PaTeX accepts up to 71 columns × 48 rows. Walls use the box-drawing glyphs shared with Spatium. Its door and floor glyph is `.`, whereas the canonical Spatium pilot uses `D` for a door and meaningful spaces for walkable cells. The sample adapter in `scripts/render-patex.mjs` converts only the handcrafted pilot fixture's non-wall cells to `.`. This conversion is for display only; it does not change the stored canonical grid or research output. The pilot fixture has no exterior blank cells, so this simple mapping is safe for that fixture. It is **not** a general adapter for generated grids with exterior spaces, furniture, or unknown topology.

The pinned upstream source, license, examples and golden tests are included in `vendor/patex`. To reproduce with Rust and a working system linker:

```powershell
Push-Location vendor/patex
cargo test
cargo build --release
Pop-Location
node scripts/render-patex.mjs
```

Studio opens its browser-rendered 3D cutaway for the validated pilot. The PaTeX reference panel displays the upstream two-bedroom blueprint. Building the CLI and running the adapter adds a separate pilot image at `public/patex-sample.png`.
