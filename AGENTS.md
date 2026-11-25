# Spatium repository instructions

## Package manager

- Use pnpm: `pnpm install`, `pnpm dev`, `pnpm test`, `pnpm lint`, `pnpm build`.

## File-scoped commands

| Task | Command |
| --- | --- |
| Lint | `pnpm eslint path/to/file.ts` |
| Test | `pnpm vitest run path/to/file.test.ts` |
| Typecheck | `pnpm tsc --noEmit` (TypeScript does not safely typecheck one file in isolation) |

## Source of truth

- Read `docs/MASTER_SPEC.md` before substantial work.
- The master specification and the teacher's original documents outrank summaries and older proposals.
- Do not claim teacher compliance until the original documents and current rubric have been checked.
- Preserve the friend's original grid-to-isometric idea and obtain the renderer source, input contract, license, reuse permission, and credit wording before integrating it.

## Working method

- Follow `docs/IMPLEMENTATION_CHECKLIST.md` one milestone at a time.
- Test and document the active milestone, then ask the owner before starting the next milestone.
- Prefer a working research prototype over broad or premature infrastructure.
- Keep changes small, typed, maintainable, and evidence-backed. Never fabricate experimental results, validity, progress, or deployment status.
- Update `docs/PROGRESS.md` and `docs/DECISIONS.md` whenever implementation status or a durable decision changes.
- For substantial tasks, identify the highest-leverage practical shortcut. Add a concise `🔴 BEST MOVE:` note only when it materially improves the approach.

## Scope and safety

- Current semester scope: single-storey residential conceptual floor plans. It is not CAD, structural engineering, or building-code certification.
- Do not add payments, RAG, model training, multi-floor support, photorealism, or other optional scope without approval.
- Do not spend money, deploy externally, publish, push destructive changes, change research methodology, or alter agreed scope without owner approval.
- Keep secrets out of Git. Use bounded inputs, server-side authorization, rate limits, HTTPS, and owner-scoped data when those milestones begin.
- Accounts are a later required enhancement, after AI feasibility and basic CRUD—not part of the first prototype.

## Representation and research invariants

- The canonical pilot grid contract is documented in `docs/REPRESENTATION.md` and shared by parser, validator, grammar, research, and renderers.
- Never trim meaningful cell whitespace or repair benchmark outputs before primary evaluation.
- Grammar-constrained and normal decoding must use the same model, prompt format, settings, paired seeds, validator, and rendering eligibility.
- Store and report failed or incomplete attempts. Keep syntax validity, spatial validity, and requirement satisfaction separate.
- Do not claim exact reproduction of the cited paper, scientific novelty, or superiority without evidence.

## Verification

- Before marking a component complete, run the relevant unit tests, lint, production build, and browser/integration checks proportional to the claim.
- Invalid geometry must not be rendered as a successful plan.
- Record commands and outcomes in `docs/PROGRESS.md`; leave unchecked items unchecked when evidence is missing.

## Commit attribution

- AI commits must include `Co-Authored-By: Codex <noreply@openai.com>`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
