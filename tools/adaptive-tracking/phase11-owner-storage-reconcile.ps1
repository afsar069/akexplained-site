# Compare the owner-local Storage object capture with the SQL data snapshot.
[CmdletBinding()]
param([string]$BackupRoot)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function ConvertFrom-PgCopyValue([string]$Value) {
    if ($Value -ceq '\N') { return $null }
    $escapes = @{b=[char]8; f=[char]12; n=[char]10; r=[char]13; t=[char]9; v=[char]11; '\'='\'}
    return [regex]::Replace($Value, '\\(.)', [Text.RegularExpressions.MatchEvaluator]{
        param($match)
        $key = $match.Groups[1].Value
        if (-not $escapes.ContainsKey($key) -or $key -cnotin @('b','f','n','r','t','v','\')) {
            throw 'Unsupported PostgreSQL COPY escape.'
        }
        return [string]$escapes[$key]
    })
}

function Read-StorageCopySnapshot([string]$DataPath) {
    $buckets = [Collections.Generic.Dictionary[string,bool]]::new([StringComparer]::Ordinal)
    $objects = [Collections.Generic.Dictionary[string,object]]::new([StringComparer]::Ordinal)
    $seen = [Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
    $reader = [IO.StreamReader]::new($DataPath, [Text.Encoding]::UTF8, $true)
    $insideCopy = $false
    $table = ''
    $columns = @{}
    try {
        while ($null -ne ($line = $reader.ReadLine())) {
            if ($insideCopy) {
                if ($line -ceq '\.') { $insideCopy = $false; $table = ''; continue }
                if (-not $table) { continue }
                $fields = $line.Split([char]9)
                if ($fields.Length -ne $columns.Count) { throw 'Invalid Storage COPY record.' }
                if ($table -ceq 'buckets') {
                    $id = ConvertFrom-PgCopyValue $fields[$columns.id]
                    $public = $fields[$columns.public]
                    if (-not $id -or $public -cnotin @('t','f')) { throw 'Invalid Storage bucket metadata.' }
                    $buckets.Add($id, ($public -ceq 't'))
                    continue
                }
                $bucket = ConvertFrom-PgCopyValue $fields[$columns.bucket_id]
                $key = ConvertFrom-PgCopyValue $fields[$columns.name]
                $json = ConvertFrom-PgCopyValue $fields[$columns.metadata]
                if (-not $bucket -or -not $key -or -not $json) { throw 'Invalid Storage object metadata.' }
                $metadata = ConvertFrom-Json $json
                $size = $metadata.PSObject.Properties['size']
                if (-not $size -or $null -eq $size.Value -or [long]$size.Value -lt 0) { throw 'Storage object lacks size metadata.' }
                $etag = $metadata.PSObject.Properties['eTag']
                $updated = if ($columns.ContainsKey('updated_at')) { ConvertFrom-PgCopyValue $fields[$columns.updated_at] }
                $objects.Add(($bucket + [char]0 + $key), [pscustomobject]@{
                    bytes=[long]$size.Value
                    etag=if ($etag) { [string]$etag.Value } else { '' }
                    updated=$updated
                })
                continue
            }
            if ($line -cnotmatch '^COPY\s+.+\s+FROM\s+stdin;\s*$') { continue }
            $insideCopy = $true
            $header = [regex]::Match($line, '^COPY\s+"?storage"?\."?(buckets|objects)"?\s*\(([^)]*)\)\s+FROM\s+stdin;\s*$')
            if (-not $header.Success) { continue }
            $table = $header.Groups[1].Value
            if (-not $seen.Add($table)) { throw 'Duplicate Storage COPY block.' }
            $columns = @{}
            $position = 0
            foreach ($name in $header.Groups[2].Value.Split(',')) {
                $columns.Add($name.Trim().Trim('"'), $position++)
            }
            $required = if ($table -ceq 'buckets') { @('id','public') } else { @('bucket_id','name','metadata') }
            foreach ($name in $required) {
                if (-not $columns.ContainsKey($name)) { throw 'Required Storage COPY column is missing.' }
            }
        }
    } finally { $reader.Dispose() }
    if ($insideCopy -or -not $seen.Contains('buckets') -or -not $seen.Contains('objects')) {
        throw 'Complete Storage COPY blocks are required.'
    }
    return @{buckets=$buckets; objects=$objects}
}

function Compare-StorageBackup([string]$BackupPath) {
    $inventoryPath = Join-Path $BackupPath 'database-export-inventory.json'
    $databaseInventory = Get-Content -LiteralPath $inventoryPath -Raw | ConvertFrom-Json
    $dataEntry = @($databaseInventory.files | Where-Object { $_.file -ceq 'data.sql' })
    $dataPath = Join-Path $BackupPath 'data.sql'
    if ($databaseInventory.status -cne 'DB_EXPORT_ONLY' -or $dataEntry.Count -ne 1 -or
        (Get-FileHash -LiteralPath $dataPath -Algorithm SHA256).Hash -ne $dataEntry[0].sha256) {
        throw 'Database export hash could not be verified.'
    }
    $database = Read-StorageCopySnapshot $dataPath
    $storageIndex = Get-Content -LiteralPath (Join-Path $BackupPath 'storage-index.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    if (@($storageIndex.objects).Count -ne $storageIndex.expectedCount) { throw 'Invalid Storage index count.' }

    $bucketIds = [Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
    $bucketDifferences = 0
    foreach ($bucket in $storageIndex.buckets) {
        if (-not $bucket.id -or $bucket.public -isnot [bool] -or -not $bucketIds.Add([string]$bucket.id)) {
            throw 'Invalid Storage bucket index.'
        }
        if (-not $database.buckets.ContainsKey($bucket.id) -or $database.buckets[$bucket.id] -ne $bucket.public) {
            $bucketDifferences++
        }
    }
    foreach ($id in $database.buckets.Keys) {
        if (-not $bucketIds.Contains($id)) { $bucketDifferences++ }
    }

    $keys = [Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
    $paths = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
    $storageRoot = Join-Path $BackupPath 'storage'
    $storageFolder = Get-Item -LiteralPath $storageRoot
    if (-not $storageFolder.PSIsContainer -or ($storageFolder.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw 'A regular Storage folder is required.'
    }
    $prefix = [IO.Path]::GetFullPath($storageRoot) + [IO.Path]::DirectorySeparatorChar
    $onlyStorage = 0
    $different = 0
    foreach ($object in $storageIndex.objects) {
        $id = $object.bucket + [char]0 + $object.key
        if (-not $bucketIds.Contains([string]$object.bucket) -or -not $object.key -or -not $keys.Add($id) -or
            $object.path -cnotmatch '^storage/[0-9]{8}\.bin\z' -or -not $paths.Add([string]$object.path)) {
            throw 'Invalid or duplicated Storage object index entry.'
        }
        $path = [IO.Path]::GetFullPath((Join-Path $BackupPath $object.path))
        if (-not $path.StartsWith($prefix, [StringComparison]::OrdinalIgnoreCase)) { throw 'Storage path leaves its backup folder.' }
        $file = Get-Item -LiteralPath $path
        if ($file.PSIsContainer -or ($file.Attributes -band [IO.FileAttributes]::ReparsePoint) -or
            $file.Length -ne $object.bytes -or
            (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash -ne $object.sha256) {
            throw 'Storage file failed its saved size or SHA-256 check.'
        }
        if (-not $database.objects.ContainsKey($id)) { $onlyStorage++; continue }
        $row = $database.objects[$id]
        if ($row.bytes -ne $object.bytes -or
            ($row.etag -and $object.sourceEtag -and $row.etag.Trim('"') -cne $object.sourceEtag.Trim('"')) -or
            ($row.updated -and $object.sourceUpdatedAt -and
                ([DateTimeOffset]$row.updated).UtcDateTime -ne ([DateTimeOffset]$object.sourceUpdatedAt).UtcDateTime)) {
            $different++
        }
    }
    $onlyDatabase = 0
    foreach ($id in $database.objects.Keys) {
        if (-not $keys.Contains($id)) { $onlyDatabase++ }
    }
    return [pscustomobject][ordered]@{
        databaseBuckets=$database.buckets.Count; storageBuckets=$bucketIds.Count; bucketDifferences=$bucketDifferences
        databaseObjects=$database.objects.Count; storageObjects=$keys.Count
        onlyDatabase=$onlyDatabase; onlyStorage=$onlyStorage; objectMetadataDifferences=$different
        checkedUtc=[DateTime]::UtcNow.ToString('o')
    }
}

if ($MyInvocation.InvocationName -eq '.') { return }
try {
    if ($BackupRoot -notmatch '^[A-Za-z]:\\') { throw 'Local backup folder required.' }
    $backup = Get-ChildItem -LiteralPath $BackupRoot -Directory -Filter 'AK-Database-*' |
        Where-Object { (Test-Path -LiteralPath (Join-Path $_.FullName 'database-export-inventory.json') -PathType Leaf) -and
            (Test-Path -LiteralPath (Join-Path $_.FullName 'storage-index.json') -PathType Leaf) } |
        Sort-Object Name -Descending | Select-Object -First 1
    if (-not $backup -or ($backup.Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw 'Verified backup folder required.' }
    $result = Compare-StorageBackup $backup.FullName
    $status = if ($result.bucketDifferences -or $result.onlyDatabase -or $result.onlyStorage -or $result.objectMetadataDifferences) {
        'AK_STORAGE_RECONCILIATION_DRIFT'
    } else { 'AK_STORAGE_RECONCILIATION_OK' }
    Write-Host "$status | dbObjects=$($result.databaseObjects) | storageObjects=$($result.storageObjects) | onlyDb=$($result.onlyDatabase) | onlyStorage=$($result.onlyStorage) | changed=$($result.objectMetadataDifferences) | bucketDifferences=$($result.bucketDifferences) | checked=$($result.checkedUtc)"
} catch {
    Write-Host "STORAGE RECONCILIATION STOPPED | $($_.Exception.GetType().Name) | line=$($_.InvocationInfo.ScriptLineNumber)" -ForegroundColor Red
    exit 1
}
