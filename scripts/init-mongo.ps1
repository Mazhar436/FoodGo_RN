[CmdletBinding()]
param([string]$MongoShell="mongosh")
$ErrorActionPreference="Stop"
& $MongoShell "mongodb://127.0.0.1:27018/admin?directConnection=true" --eval 'try { rs.status(); print("Replica set already initialized"); } catch(e) { if(e.codeName==="NotYetInitialized") {printjson(rs.initiate({_id:"foodgo-rs",members:[{_id:0,host:"127.0.0.1:27018"}]}));} else {throw e;} }'
if($LASTEXITCODE -ne 0){throw "Mongo shell initialization failed."}
for($i=0;$i -lt 30;$i++){
  & $MongoShell "mongodb://127.0.0.1:27018/admin?directConnection=true" --quiet --eval 'if(!db.hello().isWritablePrimary){quit(2)}'
  if($LASTEXITCODE -eq 0){Write-Host "MongoDB primary ready.";exit 0}
  Start-Sleep -Seconds 2
}
throw "MongoDB replica set is not primary yet. Check the server terminal."
