# LIKEFOOD - export the local XAMPP database for the VPS (run on this Windows PC).
#   powershell -ExecutionPolicy Bypass -File deploy\export-db.ps1
# Writes deploy\db\weblikefood_<date>.sql (data + schema, utf8mb4). The file is git-ignored.
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
$out = Join-Path $root "deploy\db"
New-Item -ItemType Directory -Force $out | Out-Null
$file = Join-Path $out ("weblikefood_{0}.sql" -f (Get-Date -Format "yyyy-MM-dd"))
& "C:\xampp\mysql\bin\mysqldump.exe" -u root --default-character-set=utf8mb4 --single-transaction --routines --triggers --skip-lock-tables --result-file="$file" weblikefood
Write-Host "Exported: $file ($([math]::Round((Get-Item $file).Length / 1MB, 1)) MB)"
