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

    & {
        $indexPath = Join-Path $zipFixture 'settings-inventory.json'
        $functionsPath = Join-Path $zipFixture 'settings-functions'
        New-Item -ItemType Directory -Path (Join-Path $functionsPath 'first'), (Join-Path $functionsPath 'second') | Out-Null
        [IO.File]::WriteAllText($indexPath, '{"projectRef":"almlqoxcyzwieuwrgwry","method":"dashboard-zip","functions":[{"slug":"first"},{"slug":"second"}]}')
        $replies = [System.Collections.Generic.Queue[string]]::new()
        $opened = [System.Collections.Generic.List[string]]::new()
        function Read-Host([string]$Prompt) { return $replies.Dequeue() }
        function Start-Process([string]$FilePath) { $opened.Add($FilePath) }

        $replies.Enqueue('4 off')
        $replies.Enqueue('q')
        $partial = @(Save-EdgeDashboardSettings $functionsPath $indexPath 6>&1)
        if (-not ($partial -match 'AK_EDGE_SETTINGS_PENDING \| recorded=1 \| total=2')) {
            throw 'Partial settings capture was not reported.'
        }
        $replies.Enqueue('9 on')
        $done = @(Save-EdgeDashboardSettings $functionsPath $indexPath 6>&1)
        if (-not ($done -match 'AK_EDGE_SETTINGS_OK \| functions=2 \| versionsUnknown=0') -or
            $opened.Count -ne 3 -or $opened[2] -notmatch '/functions/second\z') {
            throw 'Resuming settings capture did not skip the completed item.'
        }
        $one = Get-Content -LiteralPath (Join-Path $functionsPath 'first/deployment-settings.json') -Raw | ConvertFrom-Json
        $two = Get-Content -LiteralPath (Join-Path $functionsPath 'second/deployment-settings.json') -Raw | ConvertFrom-Json
        if ($one.version -ne 4 -or $one.verify_jwt -or $two.version -ne 9 -or -not $two.verify_jwt) {
            throw 'Observed deployment settings did not round-trip.'
        }
        Write-Host 'PHASE11_OWNER_EDGE_DASHBOARD_SETTINGS_OK (synthetic input only)'
    }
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
