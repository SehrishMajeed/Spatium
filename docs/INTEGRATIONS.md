# Spatium integrations

## What works today

The local studio sends a brief to the development-only `/api/plan` route. The
route calls a local `llama.cpp` completion server and records every attempt as
an immutable JSON file under `.local-ai/generations/`. No hosted model API key
is required for this path.

The UI compares normal and grammar-constrained decoding with the same prompt,
seed, temperature, sampling settings, validator, and rendering rules. A failed
or malformed response is retained as evidence; it is never repaired into a
successful result.

## MongoDB mirror

MongoDB is an optional evidence mirror for the current local milestone. Copy
`.env.example` to `.env.local` and set `MONGODB_URI` and optionally
`MONGODB_DB=spatium`. The server writes the same immutable attempt locally
first, then inserts it into `spatium.generations`. If MongoDB is unavailable,
the response reports a warning while local capture remains usable.

The development-only `/api/generations` route reads the latest immutable
attempts from MongoDB when it is reachable and falls back to local JSON. The
workspace restores and can resync those attempts. `/api/health` reports whether
the local inference server and MongoDB mirror are actually reachable; merely
setting a URI is not reported as a successful connection.

Do not commit a URI, password, API key, or webhook secret. `.env.local` is
ignored by Git.

## n8n and hosted deployment

n8n is not needed for the current local proof and there is no plugin to attach
yet. The future protected workflow may use `N8N_GENERATION_WEBHOOK_URL` and
`N8N_SHARED_SECRET`, but those variables are intentionally unused until the
authentication, rate-limit, timeout, and owner-scoped persistence milestones
are implemented. The current route refuses non-development requests so a
public deployment cannot accidentally expose a local model endpoint.

## Setup check

```powershell
Copy-Item .env.example .env.local
pnpm dev
```

Leave `MONGODB_URI` blank to run entirely locally.
