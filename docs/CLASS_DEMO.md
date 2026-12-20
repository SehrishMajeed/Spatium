# Spatium | Local class demonstration

This Windows setup uses MongoDB Community 8.0.20. The data directory is outside OneDrive. The executable, environment file and database are local only. This server binds to loopback without database authentication. Use synthetic classroom data on a trusted machine. Do not expose this port.

## Restart after reboot

From the repository in PowerShell, start MongoDB if it is stopped. For a fresh installation, put the official Community mongod.exe in .local-ai first.

```powershell
$root = Join-Path $env:LOCALAPPDATA Spatium
New-Item -ItemType Directory -Force -Path "$root\data"
Start-Process -WindowStyle Hidden -FilePath (Resolve-Path .local-ai/mongod.exe) -ArgumentList "--bind_ip 127.0.0.1 --port 27019 --dbpath `"$root\data`" --logpath `"$root\mongo.log`" --logappend"
pnpm dev --hostname 127.0.0.1 --port 3160
```

The current .env.local is already configured. For another checkout set MONGODB_URI to mongodb://127.0.0.1:27019 and MONGODB_DB to spatium. Generate a unique SESSION_SECRET with Node crypto.randomBytes(48).toString("hex"). Never share this file. Local JSON accounts are not migrated. Use a new demo account.

## Demonstrate persistence

1. Open http://127.0.0.1:3160/dashboard signed out. Show the login redirect.
2. Register a fictional name, phone, email and matching passwords. Confirm redirection to login. Sign in and show the dashboard totals.
3. Open Projects, add Garden flat, update the title and reload. Show the same document in MongoDB Compass if installed. Connect to mongodb://127.0.0.1:27019 and open spatium.projects.
4. Delete the test row and reload. Repeat with Plans, Briefs and Notes. Six rows enable numbered pages and continuous scrolling.
5. In the Network panel show POST and GET on /api/projects and PATCH and DELETE on /api/projects/{id}. Keep cookies, passwords and tokens off screen.
6. Sign out and revisit the dashboard. The local evaluation script exercises two accounts and checks the database directly. Run it in a second terminal with the development server running.

```powershell
node --env-file=.env.local scripts/verify-mongo.mjs
```

The 11 routes are /, /login, /register, /research, /studio, /dashboard, /profile, /projects, /plans, /briefs and /notes. Studio generation requires the local inference service described in LOCAL_AI.md. Use Save plan copy for a separate personal record. Deleting a copy leaves generation evidence intact.

Compass 1.54.1 is installed on the demo laptop. Open spatium.projects and click Refresh documents after each change in Spatium. Show the same ObjectId before and after the update. Use Delete in Spatium, never the collection delete button in Compass.

For Atlas verification use a dedicated spatium_demo database, a database user scoped to that database, and a separate local app configuration. Run the app on port 3160 with the same environment as the verifier. Use `node --env-file=.env.atlas.local scripts/verify-mongo.mjs --atlas-demo` only after setup. The default command remains loopback-only. No local account or generation data needs uploading.

Local n8n startup and verification are in AUTOMATION.md. Atlas, the exact external News API rubric, hosted generation, VPS and Vercel require separate verification.
