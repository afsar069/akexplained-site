$ErrorActionPreference = 'Stop'
. "$PSScriptRoot/phase11-owner-db-backup.ps1"
. "$PSScriptRoot/phase11-owner-edge-backup.ps1"

if ($env:OS -eq 'Windows_NT') {
    $fixture = Join-Path ([IO.Path]::GetTempPath()) ('ak-edge-guard-' + [Guid]::NewGuid())
    New-Item -ItemType Directory -Path $fixture | Out-Null
    try {
        $fake = Join-Path $fixture 'supabase.cmd'
        @'
@echo off
echo synthetic Edge warning 1>&2
echo [{"slug":"test-function","version":4,"verify_jwt":false}]
exit /b 0
'@ | Set-Content -LiteralPath $fake -Encoding ASCII
        $functions = @(Read-EdgeInventory $fake $fixture 'synthetic')
        if ($functions.Count -ne 1 -or $functions[0].slug -cne 'test-function' -or
            $functions[0].version -ne 4 -or $functions[0].verify_jwt -ne $false) {
            throw 'Synthetic function deployment metadata was lost.'
        }
        Write-Host 'PHASE11_OWNER_EDGE_INVENTORY_OK (synthetic CLI only)'
    } finally {
        Remove-Item -LiteralPath $fixture -Recurse -Force
    }
}
