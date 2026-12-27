$ErrorActionPreference="Stop"
$Root=Split-Path -Parent $PSScriptRoot
$adb=Get-Command adb.exe -ErrorAction SilentlyContinue
if($adb){$adbPath=$adb.Source}else{$adbPath="$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"}
if(!(Test-Path $adbPath)){throw "ADB not found. Check Android SDK Platform-Tools."}
& $adbPath devices
& $adbPath reverse tcp:5081 tcp:5081
if($LASTEXITCODE -ne 0){throw "Connect one authorized Android device first."}
& $adbPath reverse tcp:8081 tcp:8081
Push-Location "$Root\FoodGoMobile"
try {npm run android} finally {Pop-Location}
