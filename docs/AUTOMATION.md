# Local generation workflows

The Windows classroom instance uses Node 22.14 and n8n 2.8.4. Start it once per reboot with `powershell -File scripts/start-n8n.ps1` in a dedicated terminal if port 5678 is idle. Run `powershell -File scripts/start-model.ps1` in another terminal. It checks for a running server before loading the existing local Qwen file. Keep MongoDB and Spatium on 3160 running. The editor at http://127.0.0.1:5678 uses the existing owner's sign-in.

Check http://127.0.0.1:3160/api/health for inference online and storage mongodb-online. This does not probe the webhooks. Use the two checks below to verify them. If a response is empty, check the model first. On 20 December both workflows returned real completions after starting llama.cpp, without changing either workflow.

## Request path

1. Studio authenticates through Next.js. The API limits request size, rejects invalid modes and permits one active local generation.
2. The server sends fixed model settings and a protected header to the studio webhook. Only constrained requests carry the pilot grammar.
3. n8n verifies the header, mode and budget, then forwards selected fields to the fixed loopback llama.cpp endpoint. Invalid inputs return 400. There is no inference retry.
4. Next.js preserves the returned text, validates it and writes a new attempt to disk and MongoDB. A concept copy never replaces the original. Model or workflow errors are recorded. An HTTP timeout inside n8n may appear as a generic upstream error.

The separate benchmark webhook handles one attempt per call. The opt-in development runner drives paired requests sequentially. The frozen benchmark scheduler and full statistical report remain pending.

## Repeat the checks

```powershell
node --env-file=.env.local scripts/verify-mongo.mjs --studio-smoke
$env:SPATIUM_WORKFLOW_SMOKE="1"
node --env-file=.env.local node_modules/vitest/vitest.mjs run tests/workflow-live.test.ts
Remove-Item Env:SPATIUM_WORKFLOW_SMOKE
```

These checks retain synthetic generation records deliberately. The CRUD verifier removes only disposable accounts and mutable rows. Run one inference check at a time.

## Fresh instance

Import automation/spatium.json using the n8n CLI import:workflow command on a fresh local instance. Create or bind an HTTP Header Auth credential named Spatium local header with header X-Spatium-Key. Match its random secret to SPATIUM_N8N_KEY in .env.local and set SPATIUM_N8N_ENABLED=1. Publish both workflows. Restart the local services and verify both endpoints before the demo. Never commit a populated credential or expose the editor publicly. With the flag off, requests go directly to the local model. An enabled workflow never silently falls back.

## Submission checkout on port 3000

When the model already exists in another checkout, set SPATIUM_LOCAL_AI_DIR to its .local-ai directory before running scripts/start-model.ps1. That directory must contain runtime/llama-server.exe, its runtime libraries and qwen.gguf. For the current classroom machine use the sibling Desktop/Spatium checkout. Open the development site using localhost:3000. The verifier uses loopback and accepts a numeric port override.

```powershell
$env:SPATIUM_LOCAL_AI_DIR = (Resolve-Path ../../Spatium/.local-ai).Path
./scripts/start-model.ps1
# In a second terminal, only if n8n is offline
./scripts/start-n8n.ps1
# In a third terminal
pnpm dev --port 3000
# In a fourth terminal
$env:SPATIUM_TEST_PORT = '3000'
node --env-file=.env.local scripts/verify-mongo.mjs --atlas-demo --studio-smoke
```
