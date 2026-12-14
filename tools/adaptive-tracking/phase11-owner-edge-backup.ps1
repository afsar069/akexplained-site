# Owner-local capture of deployed source from Dashboard ZIPs or read-only Management API operations.
[CmdletBinding()]
param([string]$BackupRoot, [switch]$FromDashboardZips, [switch]$RecordDashboardSettings)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$stage = 'encrypted destination'
$project = 'almlqoxcyzwieuwrgwry'
$previousToken = $env:SUPABASE_ACCESS_TOKEN
$previousTemp = $env:TEMP
$previousTmp = $env:TMP

function Read-EdgeInventory([string]$Cli, [string]$Work, [string]$Label) {
    $jsonPath = Join-Path $Work "$Label.json"
    $result = Invoke-BackupCommand $Cli @('functions','list','--project-ref',$project,'--output','json') (Join-Path $Work "$Label.private.log") $jsonPath
    if ($result.ExitCode -ne 0) { throw 'Cannot read deployed function inventory.' }
    $json = Get-Content -LiteralPath $jsonPath -Raw -Encoding UTF8
    if ($json -notmatch '^\s*\[') { throw 'Invalid deployed function inventory.' }
    $slugSet = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
    foreach ($entry in (ConvertFrom-Json $json)) {
        if ($entry -isnot [pscustomobject] -or -not $entry.PSObject.Properties['slug'] -or
            $entry.slug -cnotmatch '^[A-Za-z0-9_-]+\z' -or -not $slugSet.Add([string]$entry.slug)) {
            throw 'Invalid or duplicated deployed function slug.'
        }
        $entry
    }
}

function Save-EdgeBackup([string]$Work, [string]$Source, [string]$FilesPath, [string]$IndexPath, [System.Collections.IDictionary]$Index) {
    $draft = Join-Path $Work 'edge-functions-index.json'
    [IO.File]::WriteAllText($draft, (ConvertTo-Json $Index -Depth 12), [Text.UTF8Encoding]::new($false))
    [IO.Directory]::Move($Source, $FilesPath)
    try { [IO.File]::Move($draft, $IndexPath) }
    catch {
        [IO.Directory]::Move($FilesPath, $Source)
        throw
    }
}

function Expand-EdgeArchive([string]$ZipPath, [string]$Source) {
    $rootPrefix = [IO.Path]::GetFullPath($Source) + [IO.Path]::DirectorySeparatorChar
    $seen = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
    $archive = [IO.Compression.ZipFile]::OpenRead($ZipPath)
    $fileCount = 0
    $sourceCount = 0
    try {
        foreach ($entry in $archive.Entries) {
            $name = $entry.FullName -creplace '^(\./)+', ''
            if ($entry.FullName -eq './') { continue }
            $isDirectory = $name.EndsWith('/')
            $parts = $name.TrimEnd('/').Split('/')
            foreach ($part in $parts) {
                if (-not $part -or $part -in @('.', '..') -or $part -match '[<>:"\\|?*\x00-\x1f]' -or
                    $part -match '[. ]\z' -or $part -match '^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|\z)') {
                    throw 'ZIP contains an unsafe Windows path.'
                }
            }
            $mode = ($entry.ExternalAttributes -shr 16) -band 0xF000
            if ($mode -notin @(0, 0x4000, 0x8000) -or ($entry.ExternalAttributes -band 0x400)) {
                throw 'ZIP contains a link or unsupported file.'
            }
            $relativePath = $parts -join [IO.Path]::DirectorySeparatorChar
            $destination = [IO.Path]::GetFullPath((Join-Path $Source $relativePath))
            if (-not $destination.StartsWith($rootPrefix, [StringComparison]::OrdinalIgnoreCase)) {
                throw 'ZIP path leaves its extraction folder.'
            }
            if ($isDirectory) {
                [IO.Directory]::CreateDirectory($destination) | Out-Null
                continue
            }
            if (-not $seen.Add($destination)) { throw 'ZIP contains files with conflicting Windows names.' }
            [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($destination)) | Out-Null
            $stream = $entry.Open()
            try {
                $file = [IO.File]::Open($destination, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::None)
                try { $stream.CopyTo($file) }
                finally { $file.Dispose() }
            } finally { $stream.Dispose() }
            if ((Get-Item -LiteralPath $destination).Length -ne $entry.Length) {
                throw 'Extracted file size differs from the ZIP.'
            }
            $fileCount++
            if ($entry.Length -gt 0 -and [IO.Path]::GetExtension($destination) -in
                @('.ts','.tsx','.js','.jsx','.mjs','.cjs','.mts','.cts')) { $sourceCount++ }
        }
    } finally { $archive.Dispose() }
    if ($sourceCount -eq 0) { throw 'The ZIP contains no nonempty Edge Function source.' }
    return $fileCount
}

function Import-EdgeDashboardArchives([string]$Root, [string]$FilesPath, [string]$IndexPath) {
    Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
    $inputFolder = Get-Item -LiteralPath (Join-Path $Root 'Edge-Downloads')
    if (-not $inputFolder.PSIsContainer -or ($inputFolder.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw 'The encrypted Edge-Downloads folder is required.'
    }
    $zips = @(Get-ChildItem -LiteralPath $inputFolder.FullName -File -Filter '*.zip' | Sort-Object Name)
    if ($zips.Count -eq 0) { throw 'No Dashboard ZIP archives found.' }
    $work = Join-Path $Root ('AK-EdgeDashboardWork-' + [Guid]::NewGuid().ToString('N'))
    $source = Join-Path $work 'edge-functions'
    New-Item -ItemType Directory -Path $source | Out-Null
    $entries = [System.Collections.Generic.List[object]]::new()
    $slugs = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
    $start = [DateTime]::UtcNow.ToString('o')
    foreach ($zip in $zips) {
        $slug = $zip.BaseName
        if ($slug -cnotmatch '^[A-Za-z0-9_-]+\z' -or -not $slugs.Add($slug) -or $zip.Length -le 0 -or
            ($zip.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
            throw 'Use one regular, nonempty ZIP named for each function slug.'
        }
        $package = Join-Path $source $slug
        $extracted = Join-Path $package 'source'
        New-Item -ItemType Directory -Path $extracted | Out-Null
        $zipCopy = Join-Path $package 'source.zip'
        $digest = (Get-FileHash -LiteralPath $zip.FullName -Algorithm SHA256).Hash
        [IO.File]::Copy($zip.FullName, $zipCopy)
        if ((Get-FileHash -LiteralPath $zipCopy -Algorithm SHA256).Hash -cne $digest) {
            throw 'The archived ZIP copy differs from the download.'
        }
        $fileCount = Expand-EdgeArchive $zipCopy $extracted
        $entries.Add([pscustomobject][ordered]@{
            slug=$slug; archive="edge-functions/$slug/source.zip"; sha256=$digest.ToLowerInvariant(); files=$fileCount
            downloadFileLastWriteUtc=$zip.LastWriteTimeUtc.ToString('o')
        })
    }
    $finish = [DateTime]::UtcNow.ToString('o')
    $index = [ordered]@{
        projectRef=$project; method='dashboard-zip'; startedUtc=$start; finishedUtc=$finish
        deploymentSettings='pending'; functions=$entries.ToArray()
    }
    Save-EdgeBackup $work $source $FilesPath $IndexPath $index
    Write-Host "AK_EDGE_ARCHIVES_OK | functions=$($entries.Count) | started=$start | finished=$finish"
    Write-Host 'Deployment settings still need Dashboard verification. Keep all ZIPs and source private.'
}

function Write-EdgeSettingsFile([string]$Path, $Settings) {
    $draft = "$Path.$([Guid]::NewGuid().ToString('N')).tmp"
    try {
        [IO.File]::WriteAllText($draft, (ConvertTo-Json $Settings -Depth 8), [Text.UTF8Encoding]::new($false))
        [IO.File]::Move($draft, $Path)
    } finally { [IO.File]::Delete($draft) }
}

function Save-EdgeDashboardSettings([string]$FilesPath, [string]$IndexPath) {
    $index = Get-Content -LiteralPath $IndexPath -Raw | ConvertFrom-Json
    if ($index.projectRef -cne $project -or $index.method -cne 'dashboard-zip' -or @($index.functions).Count -eq 0) {
        throw 'A valid Dashboard ZIP inventory is required.'
    }
    $rows = [System.Collections.Generic.List[object]]::new()
    $slugs = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
    foreach ($entry in $index.functions) {
        if ($entry.slug -cnotmatch '^[A-Za-z0-9_-]+\z' -or -not $slugs.Add([string]$entry.slug)) {
            throw 'Invalid or duplicated function slug.'
        }
        $package = Get-Item -LiteralPath (Join-Path $FilesPath $entry.slug)
        if (-not $package.PSIsContainer -or ($package.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
            throw 'A verified function folder is required.'
        }
        $settingsPath = Join-Path $package.FullName 'deployment-settings.json'
        if (Test-Path -LiteralPath $settingsPath -PathType Leaf) {
            $saved = Get-Content -LiteralPath $settingsPath -Raw | ConvertFrom-Json
            if ($saved.slug -cne $entry.slug -or $saved.verify_jwt -isnot [bool]) {
                throw 'Existing function settings do not match the archived function.'
            }
            $rows.Add($saved)
            continue
        }

        Write-Host "Function: $($entry.slug)"
        Start-Process "https://supabase.com/dashboard/project/$project/functions/$($entry.slug)"
        do {
            $value = Read-Host 'Enter Deployments number and JWT state, for example 7 off. Use unknown off if version is unavailable, or q to pause'
            if ($value -eq 'q') {
                Write-Host "AK_EDGE_SETTINGS_PENDING | recorded=$($rows.Count) | total=$(@($index.functions).Count)"
                return
            }
        } until ($value -match '^\s*(?<version>[1-9]\d{0,8}|unknown)\s+(?<jwt>on|off)\s*\z')
        $settings = [pscustomobject][ordered]@{
            slug=$entry.slug
            version=if ($Matches.version -ne 'unknown') { [int]$Matches.version } else { $null }
            verify_jwt=($Matches.jwt -eq 'on')
            source='owner-dashboard'
            observedUtc=[DateTime]::UtcNow.ToString('o')
        }
        Write-EdgeSettingsFile $settingsPath $settings
        $rows.Add($settings)
    }

    $unknown = @($rows | Where-Object { $null -eq $_.version }).Count
    $status = if ($unknown) { 'AK_EDGE_SETTINGS_PARTIAL' } else { 'AK_EDGE_SETTINGS_OK' }
    Write-Host "$status | functions=$($rows.Count) | versionsUnknown=$unknown"
}

if ($MyInvocation.InvocationName -eq '.') { return }

try {
    if (-not $BackupRoot) { $BackupRoot = Read-Host 'Enter the encrypted backup parent folder' }
    if ($BackupRoot -notmatch '^[A-Za-z]:\\' -or $BackupRoot -match '(?i)\\(OneDrive|Dropbox|Google Drive|Desktop|Downloads)(\\|$)') {
        throw 'An encrypted local backup folder is required.'
    }
    $root = Get-Item -LiteralPath $BackupRoot
    if (-not $root.PSIsContainer) { throw 'Backup folder must exist.' }
    $probe = $root
    while ($null -ne $probe) {
        if (($probe.Attributes -band [IO.FileAttributes]::ReparsePoint) -or (Test-Path -LiteralPath (Join-Path $probe.FullName '.git'))) {
            throw 'Backup path must be outside Git and cannot use links.'
        }
        $probe = $probe.Parent
    }
    if ((Read-Host 'Type ENCRYPTED to confirm this is your private mounted encrypted volume') -cne 'ENCRYPTED') {
        throw 'Encrypted storage confirmation required.'
    }
    $backup = Get-ChildItem -LiteralPath $root.FullName -Directory -Filter 'AK-Database-*' |
        Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName 'database-export-inventory.json') -PathType Leaf } |
        Sort-Object Name -Descending | Select-Object -First 1
    if (-not $backup -or ($backup.Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw 'Existing database backup required.' }
    $indexPath = Join-Path $backup.FullName 'edge-functions-index.json'
    $filesPath = Join-Path $backup.FullName 'edge-functions'
    if ($RecordDashboardSettings) {
        if ($FromDashboardZips) { throw 'Choose either ZIP import or Dashboard settings recording.' }
        $stage = 'Dashboard settings recording'
        Save-EdgeDashboardSettings $filesPath $indexPath
        exit 0
    }
    if ((Test-Path -LiteralPath $indexPath) -or (Test-Path -LiteralPath $filesPath)) { throw 'Edge Function capture already exists.' }

    if ($FromDashboardZips) {
        $stage = 'Dashboard ZIP validation'
        Import-EdgeDashboardArchives $root.FullName $filesPath $indexPath
        exit 0
    }

    $stage = 'reviewed database helper'
    $dbHelper = Join-Path $PSScriptRoot 'phase11-owner-db-backup-managed.ps1'
    $dbHelperHash = '6b6883627919d0536cbac706b6fd45e255b5e015d3d8c190c4da97cac94bbe9b'
    if ((Get-FileHash -LiteralPath $dbHelper -Algorithm SHA256).Hash -ne $dbHelperHash) {
        throw 'The reviewed database helper must be beside this script.'
    }
    . $dbHelper

    $stage = 'local CLI'
    $cli = (Get-Command supabase -CommandType Application | Select-Object -First 1).Source
    $work = Join-Path $root.FullName ('AK-EdgeWork-' + [Guid]::NewGuid().ToString('N'))
    $temp = Join-Path $work 'temp'
    New-Item -ItemType Directory -Path $temp | Out-Null
    # The CLI can spill large multipart source downloads to its temporary directory.
    $env:TEMP = $temp
    $env:TMP = $temp

    $stage = 'token input'
    $token = Read-BackupSecureText 'Paste the existing or approved scoped Supabase Personal Access Token'
    if ($token -cnotmatch '^sbp_[A-Za-z0-9_]+\z') { throw 'A Supabase Personal Access Token is required.' }
    $env:SUPABASE_ACCESS_TOKEN = $token
    Remove-Variable token

    Push-Location -LiteralPath $work
    try {
        $stage = 'Edge Function inventory'
        $start = [DateTime]::UtcNow.ToString('o')
        $first = @(Read-EdgeInventory $cli $work 'functions-before' | Sort-Object slug)
        if ($first.Count -eq 0) { throw 'No deployed functions were returned for this project.' }

        $stage = 'Edge Function source download'
        $source = Join-Path $work 'edge-functions'
        New-Item -ItemType Directory -Path $source | Out-Null
        foreach ($deployed in $first) {
            $package = Join-Path $source $deployed.slug
            New-Item -ItemType Directory -Path $package | Out-Null
            # Each deployment keeps its own shared modules, even where different
            # deployed revisions used the same relative dependency filename.
            Push-Location -LiteralPath $package
            try {
                $init = Invoke-BackupCommand $cli @('init') (Join-Path $work "$($deployed.slug).init.private.log")
                if ($init.ExitCode -ne 0) { throw 'Local Edge download setup failed.' }
                $download = Invoke-BackupCommand $cli @('functions','download',$deployed.slug,'--project-ref',$project,'--use-api') (Join-Path $work "$($deployed.slug).download.private.log")
                if ($download.ExitCode -ne 0) { throw 'The CLI did not finish downloading a deployed function.' }
            } finally { Pop-Location }
            $downloaded = @(Get-ChildItem -LiteralPath $package -Recurse -Force)
            if ($downloaded | Where-Object { $_.Attributes -band [IO.FileAttributes]::ReparsePoint }) {
                throw 'Downloaded source contains a linked file or directory.'
            }
            $folder = Join-Path $package "supabase\functions\$($deployed.slug)"
            if (-not (Get-ChildItem -LiteralPath $folder -File -Recurse | Where-Object {
                $_.Extension -in @('.ts','.tsx','.js','.jsx','.mjs','.cjs','.mts','.cts') -and $_.Length -gt 0
            } | Select-Object -First 1)) { throw 'A deployed function is missing nonempty source.' }
            $localConfig = Join-Path $package 'supabase\config.toml'
            if (Test-Path -LiteralPath $localConfig -PathType Leaf) {
                Remove-Item -LiteralPath $localConfig
            }
        }

        $stage = 'Edge Function inventory reconciliation'
        $last = @(Read-EdgeInventory $cli $work 'functions-after' | Sort-Object slug)
        if ((ConvertTo-Json -InputObject $first -Depth 12 -Compress) -cne (ConvertTo-Json -InputObject $last -Depth 12 -Compress)) {
            throw 'Deployed function inventory changed during capture.'
        }
        $finish = [DateTime]::UtcNow.ToString('o')
        $index = [ordered]@{projectRef=$project; startedUtc=$start; finishedUtc=$finish; functions=$first}
        Save-EdgeBackup $work $source $filesPath $indexPath $index
        Write-Host "AK_EDGE_CAPTURE_OK | functions=$($first.Count) | started=$start | finished=$finish"
        Write-Host 'Keep all source, deployment metadata and logs on the encrypted volume.'
    } finally { Pop-Location }
} catch {
    Write-Host "EDGE BACKUP STOPPED ($stage) | $($_.Exception.GetType().Name) | line=$($_.InvocationInfo.ScriptLineNumber)" -ForegroundColor Red
    exit 1
} finally {
    $env:SUPABASE_ACCESS_TOKEN = $previousToken
    $env:TEMP = $previousTemp
    $env:TMP = $previousTmp
    if (Get-Variable token -ErrorAction SilentlyContinue) { Remove-Variable token }
}
