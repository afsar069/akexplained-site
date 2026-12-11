$ErrorActionPreference = 'Stop'
. "$PSScriptRoot/phase11-owner-db-backup.ps1"
. "$PSScriptRoot/phase11-owner-edge-backup.ps1"

Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$zipFixture = Join-Path ([IO.Path]::GetTempPath()) ('ak-edge-zip-' + [Guid]::NewGuid())
New-Item -ItemType Directory -Path $zipFixture | Out-Null
try {
    foreach ($entryName in @('function/index.ts','../outside.ts')) {
        $invalid = $entryName.StartsWith('../')
        $label = if ($invalid) { 'unsafe' } else { 'valid' }
        $zip = Join-Path $zipFixture "$label.zip"
        $archive = [IO.Compression.ZipFile]::Open($zip, [IO.Compression.ZipArchiveMode]::Create)
        try {
            $entry = $archive.CreateEntry($entryName)
            $writer = [IO.StreamWriter]::new($entry.Open())
            try { $writer.Write('// synthetic Edge source') }
            finally { $writer.Dispose() }
        } finally { $archive.Dispose() }

        $source = Join-Path $zipFixture $label
        New-Item -ItemType Directory -Path $source | Out-Null
        if ($invalid) {
            try {
                Expand-EdgeArchive $zip $source | Out-Null
                throw 'Unsafe ZIP entry unexpectedly accepted.'
            } catch {
                if ($_.Exception.Message -ne 'ZIP contains an unsafe Windows path.') { throw }
            }
        } elseif ((Expand-EdgeArchive $zip $source) -ne 1 -or
            (Get-Content -LiteralPath (Join-Path $source 'function/index.ts') -Raw) -cne '// synthetic Edge source') {
            throw 'Edge ZIP source did not extract correctly.'
        }
    }
    if (Test-Path -LiteralPath (Join-Path $zipFixture 'outside.ts')) { throw 'ZIP extraction left its target.' }
    Write-Host 'PHASE11_OWNER_EDGE_DASHBOARD_ZIP_OK (synthetic archives only)'
} finally { Remove-Item -LiteralPath $zipFixture -Recurse -Force }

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
