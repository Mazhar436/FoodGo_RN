[CmdletBinding()]
param([string]$CacheRoot="D:\Development")
$ErrorActionPreference="Stop"
$Root=Split-Path -Parent $PSScriptRoot
if (!(Test-Path $CacheRoot)) {New-Item -ItemType Directory -Path $CacheRoot -Force | Out-Null}
$env:npm_config_cache=Join-Path $CacheRoot "NpmCache"
$env:GRADLE_USER_HOME=Join-Path $CacheRoot "Gradle"
New-Item -ItemType Directory -Path $env:npm_config_cache,$env:GRADLE_USER_HOME -Force | Out-Null
[Environment]::SetEnvironmentVariable("NPM_CONFIG_CACHE",$env:npm_config_cache,"User")
[Environment]::SetEnvironmentVariable("GRADLE_USER_HOME",$env:GRADLE_USER_HOME,"User")
node --version
if ($LASTEXITCODE -ne 0){throw "Node.js is required."}
if (!(Test-Path "$Root\backend\.env")){
  $rng=[Security.Cryptography.RandomNumberGenerator]::Create()
  $bytes=New-Object byte[] 48
  $rng.GetBytes($bytes);$rng.Dispose()
  $secret=[Convert]::ToBase64String($bytes)
  (Get-Content "$Root\backend\.env.example" -Raw).Replace("JWT_SECRET=","JWT_SECRET=$secret") | Set-Content "$Root\backend\.env" -Encoding ASCII
}
Push-Location "$Root\backend"
try {npm ci --no-audit --no-fund;if($LASTEXITCODE -ne 0){throw "Backend npm ci failed."}} finally {Pop-Location}
Push-Location "$Root\FoodGoMobile"
try {npm ci --no-audit --no-fund;if($LASTEXITCODE -ne 0){throw "Mobile npm ci failed."}} finally {Pop-Location}
Write-Host "Setup done. Start MongoDB, initialize it, then run scripts\run-api.ps1."
