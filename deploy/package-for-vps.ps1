# LIKEFOOD - make the upload archive for the VPS (run on this Windows PC).
#   powershell -ExecutionPolicy Bypass -File deploy\package-for-vps.ps1
# Creates ..\likefood-deploy.tar.gz with the source, public files and deploy\db dump,
# WITHOUT node_modules, .next, .env* (secrets stay on your PC) and logs.
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
$dest = Join-Path (Split-Path $root -Parent) "likefood-deploy.tar.gz"
Push-Location $root
try {
  tar -czf $dest `
    --exclude=node_modules --exclude=.next --exclude=.git --exclude=logs `
    --exclude=.env --exclude=.env.local --exclude=.env.production --exclude=.env.development `
    --exclude=tsconfig.tsbuildinfo --exclude=src/generated `
    .
} finally { Pop-Location }
Write-Host "Archive: $dest ($([math]::Round((Get-Item $dest).Length / 1MB, 1)) MB)"
Write-Host "Upload:  scp `"$dest`" root@<VPS_IP>:/opt/"
