$ErrorActionPreference="Stop"
$Root=Split-Path -Parent $PSScriptRoot
Push-Location "$Root\backend"
try {npm start} finally {Pop-Location}
