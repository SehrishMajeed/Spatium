# Backend reliability audit and recovery

## Verified findings — 22 December 2026

Target: Desktop/awd/Spatium, origin SehrishMajeed/Spatium. The other Desktop/Spatium checkout is distinct. Existing untracked feasibility evidence was not changed.

- Live local health: inference offline, MongoDB online. Production health: inference offline, MongoDB offline. Production Studio visibly returned a server error.
- PrivatePage awaits session/database reads without an error boundary. A valid cookie causes a database lookup, so a database outage can crash the page. Added a retry boundary using the installed Next 16.4.6 `retry` API; authorization remains unchanged.
- Accounts and generation storage use separate Mongo pools. Account pool was module-local; now cached globally across development reloads. Both pools now have bounded size, idle lifetime, connection and wait-queue timeouts. Failed generation connection attempts close their client.
- NewsAPI had no upstream timeout; now bounded to eight seconds and rejects redirects carrying its API header.
- Only Next port 3000 was initially listening. Local configuration uses loopback inference/n8n. The submission model file exists, but its runtime executable is absent. The existing sibling runtime is usable for local diagnosis; this is not a hosting solution.
- No tracked bridge implementation was found. No .env.local history was found by filename. This is NOT a comprehensive historical credential scan; rotation decisions require that remaining audit.
- Vercel connector returned only event-talk-app, not Spatium. Production environment values, logs, plan and Atlas access-list entries could not be verified through that connector. Expiry of the temporary Atlas rule is a plausible explanation, not a confirmed root cause.

## Verification

`pnpm test`: 45 passed, 2 opt-in tests skipped.
`pnpm lint`: passed with four existing unused-variable warnings in .github/modernize tooling.
`pnpm build`: passed including TypeScript and all routes.
`pnpm tsc --noEmit`: passed.
`SPATIUM_TEST_PORT=3000 node --env-file=.env.local scripts/verify-mongo.mjs --atlas-demo`: passed registration, duplicate email, login, JWT/session, projects/plans/briefs/notes CRUD and isolation, pagination, logout revocation. Uses the dedicated spatium_demo database and cleans only its disposable test records.
Initial opt-in workflow test failed because n8n was unreachable. Both failed attempts were saved, with no storage warning. They are development evidence, not benchmark results.
Local browser navigation timed out; no claim of full local visual verification. The error boundary compiled but outage/retry browser acceptance remains pending.

## Persistent hosting proposal — not deployed

Keep Vercel Next.js and Atlas. Host the existing Qwen GGUF, matching llama.cpp and n8n on an always-on Linux VPS. The current model file is about 1.21 GB; 8 GB RAM is a starting candidate, not a latency guarantee. Preserve exact model checksum, grammar, prompts and decoding settings. No training, repairs, automatic inference retries or model substitution.

`deploy/` contains systemd service templates and a Caddy reverse proxy. Only the two authenticated n8n webhook paths are public. llama.cpp and the n8n editor bind to loopback; SSH forwarding provides administrator editor access. n8n's existing Header Auth credential must be rebound during import. Caddy does not replace webhook authentication. Templates have not been exercised on Linux.

Vercel's normal outbound IPs are dynamic. Strict Atlas allowlisting therefore needs static egress on Vercel, or an approved architecture change placing database access behind a fixed-egress backend. Do not allow 0.0.0.0/0 or simply allowlist the laptop IP. Do not build an unauthenticated database proxy. Moving Next.js to the VPS reduces infrastructure complexity but changes the prescribed deployment and requires owner approval.

Current advertised costs, excluding tax/domain/usage: Hostinger KVM 2 (2 vCPU, 8 GB) $8.99/month equivalent, $215.76 upfront for 24 months, renewal $14.99/month. Vercel static IPs add $100/month per project plus Pro and private transfer charges. Actual account eligibility, region and checkout must be confirmed before purchase.
Sources: https://www.hostinger.com/vps-hosting and https://vercel.com/docs/networking/static-ips .

## Provisioning and startup after approval

1. Confirm VPS access, permanent DNS hostname, budget, Vercel team access and Atlas administrator access. Verify production URI/database/permissions without printing secrets. Confirm expired IP rules and actual server-selection errors before changing configuration.
2. Create an unprivileged `spatium` Linux user. Install a supported Node release compatible with the chosen pinned n8n version and Caddy from official distributions. Install the verified Linux llama.cpp build at /opt/spatium/runtime/llama-server and copy the unchanged GGUF to /opt/spatium/models/qwen.gguf. Verify SHA-256 against the source file for functional artifact identity.
3. Install n8n at the exact ExecStart path or adjust the template to the verified absolute executable. Create /etc/spatium/n8n.env from the example with a persistent random encryption key and owned hostname, mode 0600. Never commit the populated file. Enable disk backups including the encryption key and n8n state; test restores separately.
4. Copy service files to /etc/systemd/system. Run `systemd-analyze verify` on them, `systemctl daemon-reload`, then `systemctl enable --now spatium-llama spatium-n8n`. Verify `curl --fail http://127.0.0.1:8087/health` and n8n /healthz/readiness. Restrict SSH to administrators; allow only 80/443 publicly. Do not open 5678/8087.
5. Import automation/spatium.json into the new n8n instance. Bind HTTP Header Auth (X-Spatium-Key) to the server-side key and publish both workflows. Access editor via SSH tunnel. Confirm unauthenticated webhook requests are rejected.
6. Replace ai.example.com in Caddyfile, point DNS to the VPS, run `caddy validate --config /etc/caddy/Caddyfile`, then reload Caddy. Confirm TLS and no editor access through public paths.
7. Configure Vercel server variables: SPATIUM_N8N_ENABLED=1, permanent HTTPS SPATIUM_N8N_BASE_URL, SPATIUM_N8N_KEY, SPATIUM_ALLOW_PROD_GENERATION=1, SESSION_SECRET, MONGODB_URI and MONGODB_DB. Configure approved static-egress IPs in Atlas and least-privilege database credentials. Deploy only after owner approval.
8. Run both workflow modes with paired settings, then authenticated Studio generation and history retrieval. Preserve failed attempts. Test with the laptop switched off before claiming independence.

## Recovery and remaining engineering gates

Use systemctl status and protected journalctl output to diagnose crashes; never paste environment or raw prompts into public logs. Restart only the failed service. Health failure while a process stays alive needs monitoring and investigation; Restart=on-failure alone does not detect hangs. Maintain OS/security updates and pinned runtime upgrades with regression checks; restore n8n state together with its encryption key.

Unresolved: production credentials/network verification; complete historical secret scan; full browser E2E; session-expiry integration; n8n authenticated execution and generation retrieval after provisioning; portable Linux service validation; model latency/capacity measurement. /api/health checks direct llama health, not the active n8n transport, so it cannot establish hosted workflow readiness. The in-memory activeGeneration flag is per process, not a distributed limit. Long synchronous generation can exceed hosting limits; durable jobs/polling remain required before claiming production-grade reliability. Do not label this audit complete or the deployment production-ready.

Local follow-up: llama.cpp was started from the existing sibling runtime and /health returned HTTP 200. n8n remained unreachable after the background launcher attempt; no successful workflow completion is claimed.

## Follow-up: no-cost constraint and history repair

Owner explicitly ruled out paid services. Paid hosting proposals above are comparison only, not approved. Oracle Always Free is a conditional candidate: current official documentation describes up to 2 OCPUs/12 GB Ampere allowance, card verification, capacity constraints and possible idle-resource reclamation. Do not upgrade to paid or provision trial-only resources. ARM requires a matching llama.cpp binary and new hardware metadata; do not merge results with the previous hardware experiment. Account availability remains unverified.

Render free services sleep after 15 idle minutes and lose local filesystem state, so they are not a durable n8n SQLite/model host. Hugging Face's current Spaces overview says new compute Spaces require a paid plan, despite CPU Basic having no hourly price. A teacher-provided server is another zero-personal-cost possibility but access has not been supplied. No verified free, unattended replacement is provisioned.

Sources: https://www.oracle.com/cloud/free/faq/ ; https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier.htm ; https://render.com/docs/free ; https://huggingface.co/docs/hub/en/spaces-overview .

Fixed the production-only history denial: authenticated owner-scoped history now works in either environment, independently of inference availability. History database/auth outages return sanitized 503 responses. Hosted generation configuration now also requires the n8n enabled flag; authentication service failures return 503 rather than asking users to sign in again.

Updated suite: 46 passed, 2 opt-in skipped; build passed, lint passed with the same four pre-existing warnings. n8n eventually started successfully; a redundant startup exited because the existing instance held port 5678. Live paired workflow smoke subsequently PASSED with persisted real results: normal syntax false/spatial false, constrained syntax true/spatial false. These are development evidence, not valid plan claims. Both local health checks on ports 3000 and 3010 reported inference online and MongoDB online.

A follow-up Studio verifier on the development server failed at registration with HTTP 503, despite an earlier complete CRUD verification passing. Direct MongoDB ping subsequently passed. This transient failure remains under investigation; do not claim local authentication is fully reliable solely from the earlier pass.

Final verification limitation: the first production-server Studio smoke used an already-running older build and hit its former history 403. After restarting against the new build, the verifier stalled before its initial MongoDB output and was stopped. Subsequent local HTTP health requests also timed out. Full authenticated Studio E2E is therefore NOT verified. Earlier CRUD and paired-workflow passes remain valid point-in-time evidence, not proof of sustained availability. Browser navigation likewise timed out. Further runtime/network diagnosis is required.

The stalled verifier ultimately reported MongoNetworkError with HandshakeError, SystemOverloadedError and RetryableError labels (connection closed). This is concrete evidence of a transient database connection failure; the underlying Atlas/network cause still needs server-side logs. No secrets were logged. Both local health probes timed out at eight seconds during this interval.
