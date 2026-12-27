[CmdletBinding()]
param([string]$MongoExe="",[string]$DataPath="D:\Development\MongoFoodGo")
$ErrorActionPreference="Stop"
if(!$MongoExe){
  $found=Get-Command mongod.exe -ErrorAction SilentlyContinue
  if($found){$MongoExe=$found.Source}else{
    $candidate=Get-ChildItem "C:\Program Files\MongoDB\Server\*\bin\mongod.exe" -ErrorAction SilentlyContinue | Sort-Object FullName -Descending | Select-Object -First 1
    if($candidate){$MongoExe=$candidate.FullName}
  }
}
if(!$MongoExe -or !(Test-Path $MongoExe)){throw "MongoDB Community Server not found. Install it or pass -MongoExe with its full path."}
New-Item -ItemType Directory -Force -Path $DataPath | Out-Null
Write-Host "Starting local development-only MongoDB on port 27018. Keep this terminal open."
& $MongoExe --dbpath $DataPath --port 27018 --bind_ip 127.0.0.1 --replSet foodgo-rs
