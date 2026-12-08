$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$pidFile = Join-Path $root ".database\mongod.pid"

if (-not (Test-Path $pidFile)) {
  Write-Host "No MongoDB PID file found. It may not be running."
  exit 0
}

$processId = Get-Content $pidFile | Select-Object -First 1
$process = Get-Process -Id $processId -ErrorAction SilentlyContinue
if ($process) {
  Stop-Process -Id $processId -Force
  Write-Host "MongoDB stopped (PID $processId)."
} else {
  Write-Host "MongoDB process is not running."
}
Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
