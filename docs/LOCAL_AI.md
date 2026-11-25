# Local AI feasibility

The local pilot uses llama.cpp b12359 (commit b1b770d90) and Qwen2.5-1.5B-Instruct Q4_K_M on CPU. This smaller model is the initial hardware feasibility candidate.

## Machine

- AMD Ryzen 5 7430U, six physical cores.
- Physical memory 16,541,093,888 bytes (approximately 15.4 GiB).
- Integrated AMD Radeon graphics; pilot runs explicitly with zero GPU layers.

## Assets

- Runtime archive: https://github.com/ggml-org/llama.cpp/releases/download/b12359/llama-b12359-bin-win-cpu-x64.zip
- Model: https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF
- Model repository revision: 91cad51170dc346986eccefdc2dd33a9da36ead9.
- Filename: qwen2.5-1.5b-instruct-q4_k_m.gguf.
- Published SHA-256: 6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e.
- Model license metadata: Apache-2.0.
- Downloaded binaries and weights belong in ignored `.local-ai/`.

## Reproduce the development pair

Start the server from the repository root:

```powershell
.local-ai/runtime/llama-server.exe -m .local-ai/qwen.gguf --host 127.0.0.1 --port 8087 -c 2048 -t 6 -ngl 0 -np 1
```

In another terminal:

```powershell
$env:SPATIUM_LOCAL_AI = "1"
pnpm vitest run tests/local-ai.test.ts
Remove-Item Env:SPATIUM_LOCAL_AI
```

The runner writes one raw response per mode to a new directory under `data/feasibility/`. Request settings and prompts are stored alongside responses. Both modes use seed 42, temperature 0.2 and 512 predicted tokens. Only the constrained request includes the GBNF grammar. Output is passed directly to the shared parser.

These two development attempts establish callability and expose obvious output failures. They do not estimate comparative validity rates. Spatial validity and requirement satisfaction need the later independent validator. Report failed requests and token-limit terminations alongside completed outputs. First-request latency can include cold-start effects.

## Observed development runs — 2026-11-25

Model download SHA-256 matched the published value. All four requests returned HTTP 200 and stopped at EOS.

| Prompt | Mode | Wall-clock seconds | Syntax | Manual layout inspection |
| --- | --- | --- | --- | --- |
| Instructions only | Normal | 1.664 | Fail | Single malformed row |
| Instructions only | Constrained | 5.612 | Pass | Repeated room letters and broken boundaries |
| One handcrafted example | Normal | 4.421 | Fail | Wrong width; no doors |
| One handcrafted example | Constrained | 4.011 | Pass | Incomplete outer boundary; no doors |

Raw request/response evidence is in `data/feasibility/2026-11-25T14-23-19.601Z/` and `data/feasibility/2026-11-25T14-24-07.888Z/`.

To reproduce the second prompt variant, set `$env:SPATIUM_EXAMPLE = "1"` before running the same test. Clear it afterwards with `Remove-Item Env:SPATIUM_EXAMPLE`.

The server can run both modes at this model size. No usable floor plan was demonstrated. Manual inspection is recorded here separately from the syntax parser; it is not a substitute for the future spatial validator. The example overlaps the request and therefore does not demonstrate generalization. These tiny development pairs do not establish comparative performance. Milestone 2 remains partial pending a usable layout and further model/prompt feasibility work.

## Narrow topology feasibility run — 2026-11-25

To isolate model-serving feasibility from the broad grammar's topology weakness, `pilot-topology-dev.gbnf` offers two complete 15 × 9 layouts for the one-bedroom development prompt. It is deliberately narrow and must not be used for the final benchmark. The paired run retained the same model, prompt, example, seed, and sampling settings; only the constrained request received the grammar.

| Mode | Wall-clock seconds | Syntax | Inspection |
| --- | --- | --- | --- |
| Normal | 4.728 | Fail | Nine rows, but 22 columns; no doors |
| Topology-constrained | 5.089 | Pass | Complete four-room grid, two internal doors, and boundary entrance into the living room |

The immutable raw evidence is in `data/feasibility/2026-11-25T15-56-02.301Z/`. Two preceding connection attempts are also retained at `2026-11-25T15-54-13.164Z/` and `2026-11-25T15-54-50.551Z/`; both modes failed before inference because the sandboxed test process could not reach the loopback server.

Reproduce the topology feasibility pair with:

```powershell
$env:SPATIUM_LOCAL_AI = "1"
$env:SPATIUM_EXAMPLE = "1"
$env:SPATIUM_GRAMMAR = "topology-dev"
pnpm vitest run tests/local-ai.test.ts
```

This run satisfies the Milestone 2 requirement that both modes are callable and at least one raw model output is accepted by the shared parser and eligible for the existing 2D renderer. It does not establish generalization, spatial validity under an independent validator, or superiority. Milestone 3 must define and implement those checks before the grammar or prompt is frozen for research.
