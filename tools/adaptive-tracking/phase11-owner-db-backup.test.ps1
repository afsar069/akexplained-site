$ErrorActionPreference = 'Stop'
. "$PSScriptRoot/phase11-owner-db-backup.ps1"
$good = @(
 'postgresql://postgres.almlqoxcyzwieuwrgwry:synthetic@aws-0-ap-south-1.pooler.supabase.com:5432/postgres',
 'postgresql://postgres:synthetic@db.almlqoxcyzwieuwrgwry.supabase.co:5432/postgres?sslmode=require'
)
$bad = @(
 'postgresql://postgres.zxzdcrteovjcixpluuyc:synthetic@aws-0-ap-south-1.pooler.supabase.com:5432/postgres',
 'postgresql://postgres.almlqoxcyzwieuwrgwry:synthetic@aws-0-ap-south-1.pooler.supabase.com:6543/postgres',
 'postgresql://postgres.almlqoxcyzwieuwrgwry:synthetic@aws-0-ap-south-1.pooler.supabase.com.evil.test:5432/postgres',
 'postgresql://postgres:synthetic@127.0.0.1:5432/postgres',
 'postgresql://postgres:synthetic@db.almlqoxcyzwieuwrgwry.supabase.co:5432/postgres?sslmode=disable',
 'postgresql://postgres.almlqoxcyzwieuwrgwry:YOUR-PASSWORD@aws-0-ap-south-1.pooler.supabase.com:5432/postgres'
)
foreach ($v in $good) { if (-not (Test-ProductionConnection $v)) { throw 'Valid synthetic production route rejected' } }
foreach ($v in $bad) { if (Test-ProductionConnection $v) { throw 'Unsafe synthetic route accepted' } }
Write-Host 'PHASE11_OWNER_BACKUP_CONNECTION_GUARD_OK (synthetic URLs only)'

$template = 'postgresql://postgres.almlqoxcyzwieuwrgwry:[YOUR-PASSWORD]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres'
$syntheticPassword = 'a@ b:%/?#+&"'
$connection = New-ProductionPoolerConnection $template $syntheticPassword
$encoded = 'a%40%20b%3A%25%2F%3F%23%2B%26%22'
if ($connection -cne $template.Replace('[YOUR-PASSWORD]', $encoded) -or -not (Test-ProductionConnection $connection)) {
    throw 'Synthetic password was not encoded correctly or was rejected'
}
$dashboardTemplate = $template.Replace('[YOUR-PASSWORD]', '[YOUR-DATABASE-PASSWORD]')
if ((New-ProductionPoolerConnection $dashboardTemplate $syntheticPassword) -cne $connection -or (Test-ProductionConnection $dashboardTemplate)) {
    throw 'Current dashboard password placeholder was not handled correctly'
}
$badTemplates = @(
    $template.Replace(':5432/', ':6543/'),
    $template.Replace('almlqoxcyzwieuwrgwry', 'zxzdcrteovjcixpluuyc'),
    $template.Replace('[YOUR-PASSWORD]', 'already-filled'),
    $template.Replace('.com:', '.com.example.test:'),
    ($template + '?sslmode=disable')
)
foreach ($badTemplate in $badTemplates) {
    try {
        New-ProductionPoolerConnection $badTemplate $syntheticPassword | Out-Null
        throw 'Unsafe synthetic Session pooler template accepted'
    } catch {
        if ($_.Exception.Message -ne 'Use the exact production Session pooler template with its password placeholder.') { throw }
    }
}
Write-Host 'PHASE11_OWNER_BACKUP_POOLER_TEMPLATE_OK (synthetic values only)'

if ($env:OS -eq 'Windows_NT') {
    $fixture = Join-Path ([IO.Path]::GetTempPath()) ('ak-backup-guard-' + [Guid]::NewGuid())
    $originalPath = $env:Path
    New-Item -ItemType Directory -Path $fixture | Out-Null
    try {
        $dockerFake = Join-Path $fixture 'docker.cmd'
        $supabaseFake = Join-Path $fixture 'supabase.cmd'
        @'
@echo off
echo synthetic Docker warning 1>&2
exit /b 0
'@ | Set-Content -LiteralPath $dockerFake -Encoding ASCII
        @'
@echo off
echo synthetic CLI notice 1>&2
if "%1"=="init" exit /b 0
if "%1 %2"=="db diff" (
    echo -- Synthetic schema SQL
    exit /b 0
)
echo    --db-url string
echo    --role-only --data-only --use-copy --schema --file
if "%1 %2 %3"=="db dump --help" exit /b 0
exit /b 9
'@ | Set-Content -LiteralPath $supabaseFake -Encoding ASCII
        $env:Path = "$fixture;$originalPath"

        $tools = Assert-LocalPrerequisites
        if ($tools.Cli -ne $supabaseFake -or $tools.RemoteFlag -ne '--db-url') { throw 'Synthetic prerequisite lookup failed' }
        $log = Join-Path $fixture 'synthetic.log'
        $result = Invoke-BackupCommand $supabaseFake @('synthetic-failure') $log
        if ($result.ExitCode -ne 9 -or (Get-Content -LiteralPath $log -Raw) -notmatch 'synthetic CLI notice') {
            throw 'Native error exit or redirected stderr was lost'
        }

        $work = Join-Path $fixture 'schema-work'
        New-Item -ItemType Directory -Path $work | Out-Null
        $sqlPath = Join-Path $fixture 'auth-storage-changes.sql'
        $captured = Save-BackupManagedSchemaDiff $supabaseFake 'synthetic-connection' $work $sqlPath
        $sql = Get-Content -LiteralPath $sqlPath -Raw
        $diffLog = Get-Content -LiteralPath (Join-Path $work 'diff.private.log') -Raw
        if (-not $captured -or $sql.Trim() -cne '-- Synthetic schema SQL' -or $diffLog -notmatch 'synthetic CLI notice') {
            throw 'Managed schema capture mixed SQL and diagnostics or lost output'
        }
        Write-Host 'PHASE11_OWNER_MANAGED_SCHEMA_CAPTURE_OK (synthetic executable only)'

        '@exit /b 9' | Set-Content -LiteralPath $dockerFake -Encoding ASCII
        try {
            Assert-LocalPrerequisites | Out-Null
            throw 'Failed Docker prerequisite accepted'
        } catch {
            if ($_.Exception.Message -ne 'Open Docker Desktop and wait until its engine is running.') { throw }
        }
        Write-Host 'PHASE11_OWNER_BACKUP_NATIVE_STDERR_OK (synthetic executables only)'
    } finally {
        $env:Path = $originalPath
        Remove-Item -LiteralPath $fixture -Recurse -Force
    }
}
