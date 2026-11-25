# Architecture

## Current Milestone 1 slice

```text
handcrafted fixture
      ↓
Unicode-safe parser → typed canonical FloorPlan
      ↓                         ↓
parser report               SVG renderer
```

The parser is framework-independent. The UI consumes its typed result and never sends unparsed text directly to the renderer. This boundary is intentionally small so the future validator, GBNF grammar, AI adapter, persistence layer, and research pipeline can share one representation.

## Planned system path

```text
Browser → Next.js server API → protected n8n job → private llama.cpp
   ↑              ↓                    ↓                 ↓
viewers ← canonical parser/validator ← raw output ← generation metadata
                   ↓
                MongoDB
```

Slow generation and experiments should use durable job records with status polling, not a long-running Vercel request. Product and research paths must call the same parser and validator. The inference service, workflow secrets, and database credentials remain server-side.

## Technology baseline

- Next.js 16.4.6 App Router, React 19.3.0, TypeScript, Tailwind CSS 4.3.3, and custom CSS.
- Vitest for unit tests. Playwright remains planned for browser journeys.
- pnpm 11.17.0 is the repository package manager because the installed npm client blocked the initial scaffold under its script-approval policy.
- MongoDB, authentication, n8n, llama.cpp, model selection, and deployments are intentionally not initialized in Milestone 1.
