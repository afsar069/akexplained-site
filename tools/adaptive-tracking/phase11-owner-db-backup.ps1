# Owner-local backup capture only. No restore, deployment, SQL mutation or upload.
# Default invocation checks prerequisites without reading production.
[CmdletBinding()]
param([switch]$Export, [switch]$SessionPoolerTemplate, [switch]$CaptureManagedSchemas)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$ProjectRef = 'almlqoxcyzwieuwrgwry'
function Test-ProductionConnection([string]$Connection) {
    $uri = $null
    if (-not [Uri]::TryCreate($Connection, [UriKind]::Absolute, [ref]$uri)) { return $false }
    if ($uri.Scheme -ne 'postgresql' -or $uri.Port -ne 5432 -or $uri.AbsolutePath -ne '/postgres' -or $uri.Fragment) { return $false }
    if ($uri.Query -notin @('', '?sslmode=require', '?sslmode=verify-full')) { return $false }
    $parts = $uri.UserInfo.Split(':', 2)
    if ($parts.Count -ne 2 -or -not $parts[1] -or $parts[1] -match 'YOUR(?:.DATABASE)?.PASSWORD|%5BYOUR') { return $false }
    $pooler = $uri.Host -match '^aws-[0-9]+-[a-z0-9-]+\.pooler\.supabase\.com$' -and $parts[0] -ceq "postgres.$ProjectRef"
    $direct = $uri.Host -in @("db.$ProjectRef.supabase.co", "db.$ProjectRef.supabase.com") -and $parts[0] -cin @('postgres', "postgres.$ProjectRef")
    return ($pooler -or $direct)
}
function New-ProductionPoolerConnection([string]$Template, [string]$Password) {
    $Template = $Template.Trim().Replace('[YOUR-DATABASE-PASSWORD]', '[YOUR-PASSWORD]')
    $prefix = "postgresql://postgres.${ProjectRef}:[YOUR-PASSWORD]@"
    if (-not $Template.StartsWith($prefix, [StringComparison]::Ordinal) -or
        $Template.Substring($prefix.Length) -cnotmatch '^aws-[0-9]+-[a-z0-9-]+\.pooler\.supabase\.com:5432/postgres(?:\?sslmode=(?:require|verify-full))?\z') {
        throw 'Use the exact production Session pooler template with its password placeholder.'
    }
    if (-not $Password) { throw 'The existing database password is required.' }
    return $Template.Replace('[YOUR-PASSWORD]', [Uri]::EscapeDataString($Password))
}
function Read-BackupSecureText([string]$Prompt) {
    $inputValue = Read-Host $Prompt -AsSecureString
    try {
        $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($inputValue)
        try {
            return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
        } finally {
            [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
        }
    } finally {
        $inputValue.Dispose()
    }
}
function Invoke-BackupCommand([string]$Executable, [string[]]$Arguments, [string]$LogPath, [string]$OutputPath) {
    # Windows PowerShell 5.1 can turn redirected native stderr into a terminating
    # RemoteException under Stop, even when the process exits successfully.
    $ErrorActionPreference = 'Continue'
    $PSNativeCommandUseErrorActionPreference = $false
    $global:LASTEXITCODE = -1
    if ($OutputPath) {
        # Keep CLI diagnostics out of the SQL and write UTF-8 without a BOM on PowerShell 5.1.
        $encoding = [Console]::OutputEncoding
        try {
            [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
            $lines = @(& $Executable @Arguments 2> $LogPath)
            $exitCode = $LASTEXITCODE
            if ($exitCode -eq 0) { [IO.File]::WriteAllLines($OutputPath, [string[]]$lines, [Text.UTF8Encoding]::new($false)) }
            return @{ExitCode=$exitCode}
        } finally {
            [Console]::OutputEncoding = $encoding
        }
    }
    if ($LogPath) {
        & $Executable @Arguments *> $LogPath
        return @{ExitCode=$LASTEXITCODE}
    }
    $output = & $Executable @Arguments 2>&1 | Out-String
    return @{ExitCode=$LASTEXITCODE; Output=$output}
}
function Assert-LocalPrerequisites {
    $cli = Get-Command supabase -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $cli) { throw 'Supabase CLI is missing. Install the official Windows CLI first.' }
    $docker = Get-Command docker -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $docker) { throw 'Docker Desktop is missing.' }
    $dockerInfo = Invoke-BackupCommand $docker.Source @('info')
    if ($dockerInfo.ExitCode -ne 0) { throw 'Open Docker Desktop and wait until its engine is running.' }
    $dumpHelp = Invoke-BackupCommand $cli.Source @('db','dump','--help')
    if ($dumpHelp.ExitCode -ne 0) { throw 'Cannot read CLI dump options.' }
    $help = $dumpHelp.Output
    foreach ($flag in @('--role-only','--data-only','--use-copy','--schema','--file')) {
        if (-not $help.Contains($flag)) { throw 'Unsupported CLI dump options. Review the official documentation.' }
    }
    $remoteFlag = if ($help -match '(?m)^\s*(?:-\w,\s*)?--db-url\b') {'--db-url'} elseif ($help -match '(?m)^\s*(?:-\w,\s*)?--remote\b') {'--remote'} else {throw 'No supported remote connection flag.'}
    return @{Cli=$cli.Source; RemoteFlag=$remoteFlag}
}
function Save-BackupManagedSchemaDiff([string]$Cli, [string]$Connection, [string]$WorkFolder, [string]$Destination) {
    $draft = Join-Path $WorkFolder 'auth-storage-changes.draft.sql'
    Push-Location -LiteralPath $WorkFolder
    try {
        $init = Invoke-BackupCommand $Cli @('init') (Join-Path $WorkFolder 'init.private.log')
        if ($init.ExitCode -ne 0) { throw 'Managed schema diff local initialization failed.' }
        # The CLI compares a disposable local shadow database with the remote
        # catalog. Its generated SQL is saved for review, never applied here.
        $diff = Invoke-BackupCommand $Cli @('db','diff','--db-url',$Connection,'--schema','auth,storage') (Join-Path $WorkFolder 'diff.private.log') $draft
        if ($diff.ExitCode -ne 0) { throw 'Managed schema diff failed.' }
    } finally {
        Pop-Location
    }
    if ([string]::IsNullOrWhiteSpace([IO.File]::ReadAllText($draft))) { return $false }
    [IO.File]::Move($draft, $Destination)
    return $true
}
# Dot-sourcing loads functions for offline synthetic unit tests only.
if ($MyInvocation.InvocationName -eq '.') { return }
$failureStage = 'CLI preflight'
try {
    $tools = Assert-LocalPrerequisites
    Write-Host 'PASS: official CLI command, Docker engine and dump options available.'
    if ($Export -and $CaptureManagedSchemas) { throw 'Choose one backup stage at a time.' }
    if (-not ($Export -or $CaptureManagedSchemas)) {
        Write-Host 'AK_BACKUP_PREFLIGHT_OK (no production connection made)'
        exit 0
    }
    $failureStage = 'encrypted destination'
    $folder = Read-Host 'Enter the full path of an existing private encrypted LOCAL folder'
    if ($folder -notmatch '^[A-Za-z]:\\' -or $folder -match '(?i)\\(OneDrive|Dropbox|Google Drive|Desktop|Downloads)(\\|$)') { throw 'Use a private encrypted local drive or container, not a synced or download folder.' }
    $root = Get-Item -LiteralPath $folder
    if (-not $root.PSIsContainer -or ($root.Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw 'Use a real encrypted directory, not a link.' }
    $probe = $root
    while ($null -ne $probe) {
        if (($probe.Attributes -band [IO.FileAttributes]::ReparsePoint) -or (Test-Path -LiteralPath (Join-Path $probe.FullName '.git'))) { throw 'A linked or Git working directory is not a backup destination.' }
        $probe = $probe.Parent
    }
    if ((Read-Host 'Type ENCRYPTED to confirm this is an owner-only encrypted local volume') -cne 'ENCRYPTED') { throw 'Encryption confirmation required.' }
    $failureStage = 'connection input'
    try {
        if ($SessionPoolerTemplate) {
            $template = Read-BackupSecureText 'Paste the production Session pooler URI exactly as copied, with its password placeholder'
            $password = Read-BackupSecureText 'Enter the existing database password'
            $db = New-ProductionPoolerConnection $template $password
            Remove-Variable password
        } else {
            $db = Read-BackupSecureText 'Paste production Session pooler connection URL privately (with existing DB password)'
        }
        if (-not (Test-ProductionConnection $db)) { throw 'Connection does not match the exact AK Explained production project and supported session/direct port.' }
        if (-not $db.Contains('?')) { $db += '?sslmode=require' }
        if ($CaptureManagedSchemas) {
            $failureStage = 'managed schema capture'
            $backup = Get-ChildItem -LiteralPath $root.FullName -Directory -Filter 'AK-Database-*' |
                Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName 'database-export-inventory.json') -PathType Leaf } |
                Sort-Object Name -Descending | Select-Object -First 1
            if (-not $backup -or ($backup.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
                throw 'A completed export in a regular directory is required.'
            }
            $destination = Join-Path $backup.FullName 'auth-storage-changes.sql'
            if (Test-Path -LiteralPath $destination) { throw 'Managed schema capture already exists.' }
            $inventory = Get-Content -LiteralPath (Join-Path $backup.FullName 'database-export-inventory.json') -Raw | ConvertFrom-Json
            if ($inventory.status -cne 'DB_EXPORT_ONLY') { throw 'Completed database export inventory required.' }
            $databaseFinished = ([DateTimeOffset]$inventory.finishedUtc).UtcDateTime.ToString('o')
            $work = Join-Path $root.FullName ('AK-ManagedSchemaWork-' + [Guid]::NewGuid().ToString('N'))
            New-Item -ItemType Directory -Path $work | Out-Null
            $start = [DateTime]::UtcNow.ToString('o')
            $hasDiff = Save-BackupManagedSchemaDiff $tools.Cli $db $work $destination
            $finished = [DateTime]::UtcNow.ToString('o')
            if (-not $hasDiff) {
                Write-Host "AK_MANAGED_SCHEMA_DIFF_EMPTY | started=$start | finished=$finished | databaseFinished=$databaseFinished"
                exit 0
            }
            Write-Host "AK_MANAGED_SCHEMA_DIFF_OK | started=$start | finished=$finished | databaseFinished=$databaseFinished"
            Write-Host 'The SQL is saved for review. Keep generated SQL and private logs on the encrypted volume.'
            exit 0
        }
        $failureStage = 'output folder'
        $out = Join-Path $root.FullName ('AK-Database-' + [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssfffZ'))
        if (Test-Path -LiteralPath $out) { throw 'Backup destination already exists.' }
        New-Item -ItemType Directory -Path $out | Out-Null
        $start = [DateTime]::UtcNow.ToString('o')
        $steps = @(
            @{File='roles.sql'; Flags=@('--role-only')},
            @{File='schema.sql'; Flags=@()},
            @{File='data.sql'; Flags=@('--use-copy','--data-only','-x','storage.buckets_vectors','-x','storage.vector_indexes')},
            @{File='history_schema.sql'; Flags=@('--schema','supabase_migrations')},
            @{File='history_data.sql'; Flags=@('--use-copy','--data-only','--schema','supabase_migrations')}
        )
        foreach ($step in $steps) {
            $failureStage = $step.File
            $dest = Join-Path $out $step.File
            $argsForDump = @('db','dump',$tools.RemoteFlag,$db,'-f',$dest) + $step.Flags
            # CLI output stays on the owner's encrypted local disk; never share these logs.
            $logPath = Join-Path $out ($step.File + '.private.log')
            $dump = Invoke-BackupCommand $tools.Cli $argsForDump $logPath
            if ($dump.ExitCode -ne 0 -or -not (Test-Path -LiteralPath $dest) -or (Get-Item -LiteralPath $dest).Length -eq 0) { throw ('Export failed: ' + $step.File + '. Keep partial files private. Do not report success.') }
            Write-Host ('PASS: ' + $step.File)
        }
        $failureStage = 'database inventory'
        $rows = foreach ($step in $steps) {
            $file = Get-Item -LiteralPath (Join-Path $out $step.File)
            @{file=$step.File; bytes=$file.Length; sha256=(Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash}
        }
        @{status='DB_EXPORT_ONLY'; startedUtc=$start; finishedUtc=[DateTime]::UtcNow.ToString('o'); files=@($rows); completeProjectBackup=$false; isolatedRestoreVerified=$false} | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $out 'database-export-inventory.json') -Encoding UTF8
        Write-Host 'AK_DATABASE_EXPORT_OK (five nonempty SQL dumps; NOT full backup or restore acceptance)'
        Write-Host 'Keep the private folder and logs on the encrypted volume. Do not upload them or send screenshots of contents.'
    } finally {
        Remove-Variable db,template,password,argsForDump -ErrorAction SilentlyContinue
    }
} catch {
    # No raw exception, URL, student data, path or credentials printed.
    Write-Host "BACKUP STOPPED (${failureStage}). No success marker was issued." -ForegroundColor Red
    exit 1
}
