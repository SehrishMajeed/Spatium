$ErrorActionPreference = "Stop"
$ai = if ($env:SPATIUM_LOCAL_AI_DIR) { $env:SPATIUM_LOCAL_AI_DIR } else { Join-Path $PSScriptRoot "../.local-ai" }
$server = Join-Path $ai "runtime/llama-server.exe"
$model = Join-Path $ai "qwen.gguf"
if (Get-NetTCPConnection -LocalPort 8087 -State Listen -ErrorAction SilentlyContinue) {
  $health = Invoke-RestMethod -Uri "http://127.0.0.1:8087/health" -TimeoutSec 4
  if ($health.status -ne "ok") { throw "Port 8087 is occupied but the model is not ready." }
  Write-Output "Model server already online."
  return
}
if (!(Test-Path $server) -or !(Test-Path $model)) {
  throw "Expected .local-ai/runtime/llama-server.exe and .local-ai/qwen.gguf."
}
& $server -m $model --host 127.0.0.1 --port 8087 -c 2048 -t 6 -ngl 0 -np 1
exit $LASTEXITCODE
