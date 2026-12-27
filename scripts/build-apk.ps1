[CmdletBinding()]
param([ValidateSet("arm64-v8a","universal")] [string]$Architecture="arm64-v8a",[string]$CacheRoot="D:\Development")
$ErrorActionPreference="Stop"
$Root=Split-Path -Parent $PSScriptRoot
$env:GRADLE_USER_HOME=Join-Path $CacheRoot "Gradle"
$env:npm_config_cache=Join-Path $CacheRoot "NpmCache"
Push-Location "$Root\FoodGoMobile\android"
try {
  if($Architecture -eq "arm64-v8a"){& .\gradlew.bat :app:assembleRelease -PreactNativeArchitectures=arm64-v8a}
  else {& .\gradlew.bat :app:assembleRelease}
  if($LASTEXITCODE -ne 0){throw "Gradle build failed. Read the first error above."}
  Write-Host "APK: $Root\FoodGoMobile\android\app\build\outputs\apk\release\app-release.apk"
} finally {Pop-Location}
