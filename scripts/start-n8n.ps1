# Run the installed Windows n8n instance on loopback for class.
$ErrorActionPreference = "Stop"
$runtime = Join-Path $HOME "n8n-env/node-v22.14.0-win-x64"
$cli = Join-Path $HOME "n8n-env/n8n-local/node_modules/n8n/bin/n8n"
if (!(Test-Path $cli) -or !(Test-Path "$runtime/node.exe")) {
  throw "This launcher expects the classroom Node 22 and n8n installation. See docs/AUTOMATION.md."
}
$env:Path = "$runtime;$env:Path"
$env:N8N_USER_FOLDER = $HOME
$env:N8N_LISTEN_ADDRESS = "127.0.0.1"
$env:N8N_HOST = "127.0.0.1"
$env:N8N_PORT = "5678"
$env:N8N_DIAGNOSTICS_ENABLED = "false"
$env:N8N_VERSION_NOTIFICATIONS_ENABLED = "false"
$env:N8N_TEMPLATES_ENABLED = "false"
& "$runtime/node.exe" $cli start
