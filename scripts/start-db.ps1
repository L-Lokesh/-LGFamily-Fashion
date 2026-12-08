$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$dbRoot = Join-Path $root ".database"
$zipPath = Join-Path $dbRoot "download\mongodb.zip"
$extractDir = Join-Path $dbRoot "mongodb"
$dataDir = Join-Path $dbRoot "data"
$logDir = Join-Path $dbRoot "logs"
$pidFile = Join-Path $dbRoot "mongod.pid"

New-Item -ItemType Directory -Force -Path $dbRoot, $dataDir, $logDir, (Join-Path $dbRoot "download") | Out-Null

$mongod = Get-ChildItem -Path $extractDir -Filter "mongod.exe" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $mongod) {
  if (-not (Test-Path $zipPath)) {
    Write-Host "Downloading MongoDB 8.0 (about 150 MB)..."
    & curl.exe -L --retry 3 -o $zipPath "https://fastdl.mongodb.org/windows/mongodb-windows-x86_64-8.0.40.zip"
    if ($LASTEXITCODE -ne 0) { throw "MongoDB download failed." }
  }
  Write-Host "Extracting MongoDB..."
  if (Test-Path $extractDir) { Remove-Item $extractDir -Recurse -Force }
  Expand-Archive -Path $zipPath -DestinationPath $extractDir -Force
  $mongod = Get-ChildItem -Path $extractDir -Filter "mongod.exe" -Recurse | Select-Object -First 1
}
if (-not $mongod) { throw "mongod.exe was not found after extraction." }

$alreadyRunning = $false
if (Test-Path $pidFile) {
  $existingPid = Get-Content $pidFile | Select-Object -First 1
  $proc = Get-Process -Id $existingPid -ErrorAction SilentlyContinue
  if ($proc) { $alreadyRunning = $true }
}

if (-not $alreadyRunning) {
  Write-Host "Starting MongoDB as a single-node replica set on 127.0.0.1:27017..."
  $mongodArgs = @(
    "--replSet", "rs0",
    "--port", "27017",
    "--bind_ip", "127.0.0.1",
    "--dbpath", "`"$dataDir`"",
    "--logpath", "`"$logDir\mongod.log`"",
    "--logappend"
  )
  $process = Start-Process -FilePath $mongod.FullName -ArgumentList $mongodArgs -PassThru -WindowStyle Hidden
  $process.Id | Set-Content $pidFile
  Write-Host "mongod started with PID $($process.Id)"
} else {
  Write-Host "MongoDB is already running."
}

$ready = $false
for ($i = 0; $i -lt 30; $i++) {
  try {
    $client = New-Object System.Net.Sockets.TcpClient
    $client.Connect("127.0.0.1", 27017)
    $client.Close()
    $ready = $true
    break
  } catch {
    Start-Sleep -Milliseconds 800
  }
}
if (-not $ready) { throw "MongoDB did not open port 27017. Check .database\logs\mongod.log" }

Push-Location (Join-Path $root "backend")
try {
  node (Join-Path $root "scripts\init-replset.js")
  if ($LASTEXITCODE -ne 0) { throw "Replica set initialization failed." }
} finally {
  Pop-Location
}

Write-Host ""
Write-Host "MongoDB is ready: mongodb://127.0.0.1:27017/generations_wear?replicaSet=rs0"
