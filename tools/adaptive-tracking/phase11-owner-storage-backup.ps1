# Owner-local read-only export of Supabase Storage object bytes and inventory.
[CmdletBinding()]
param([string]$BackupRoot)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Net.Http

$projectRef = 'almlqoxcyzwieuwrgwry'
$storageUrl = "https://$projectRef.supabase.co/storage/v1/"
$pageSize = 100

function Read-ExistingStorageKey {
    $value = Read-Host 'Paste an existing production Supabase secret or legacy service_role key' -AsSecureString
    try {
        $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($value)
        try { $key = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer).Trim() }
        finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer) }
    } finally { $value.Dispose() }
    if ($key -cmatch '^sb_secret_[A-Za-z0-9_-]+\z') { return $key }
    if ($key -cnotmatch '^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\z') {
        throw 'An existing privileged Storage key is required.'
    }
    $payload = $key.Split('.')[1].Replace('-', '+').Replace('_', '/')
    $payload = $payload.PadRight($payload.Length + ((4 - $payload.Length % 4) % 4), '=')
    $jwt = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($payload)) | ConvertFrom-Json
    if ($jwt.role -cne 'service_role' -or $jwt.ref -cne $projectRef) {
        throw 'The legacy key must belong to the production project and have the service_role claim.'
    }
    return $key
}

function ConvertFrom-StorageListJson([string]$Json) {
    if ($Json -notmatch '^\s*\[') { throw 'Storage returned an invalid list response.' }
    if ($Json -match '^\s*\[\s*\]\s*\z') { return }
    # Windows PowerShell 5.1 can emit a whole JSON array as one pipeline item.
    # Enumerate the decoded records explicitly and emit nothing for an empty page.
    $decoded = ConvertFrom-Json -InputObject $Json
    if ($null -eq $decoded) { throw 'Storage returned an invalid list response.' }
    foreach ($record in $decoded) {
        if ($record -isnot [pscustomobject]) { throw 'Storage returned an invalid list response.' }
        $record
    }
}

function Read-StorageJson([System.Net.Http.HttpClient]$Client, [string]$Path, [string]$Body) {
    $response = if ($Body) {
        $content = [System.Net.Http.StringContent]::new($Body, [Text.Encoding]::UTF8, 'application/json')
        try { $Client.PostAsync($Path, $content).GetAwaiter().GetResult() }
        finally { $content.Dispose() }
    } else {
        $Client.GetAsync($Path).GetAwaiter().GetResult()
    }
    try {
        if (-not $response.IsSuccessStatusCode) { throw "Storage HTTP $([int]$response.StatusCode)" }
        $json = $response.Content.ReadAsStringAsync().GetAwaiter().GetResult()
        ConvertFrom-StorageListJson $json
    } finally { $response.Dispose() }
}

function Read-StorageSnapshot([System.Net.Http.HttpClient]$Client) {
    $buckets = [System.Collections.Generic.List[object]]::new()
    $objects = [System.Collections.Generic.List[object]]::new()
    $bucketIds = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
    for ($offset = 0; ; $offset += $pageSize) {
        $page = @(Read-StorageJson $Client "bucket?limit=$pageSize&offset=$offset&sortColumn=id&sortOrder=asc")
        foreach ($bucket in $page) {
            if (-not $bucket.id -or -not $bucketIds.Add([string]$bucket.id)) { throw 'Invalid or duplicated Storage bucket.' }
            $buckets.Add($bucket)
        }
        if ($page.Count -lt $pageSize) { break }
    }

    foreach ($bucket in $buckets) {
        $bucketPath = [Uri]::EscapeDataString([string]$bucket.id)
        if ($bucket.id -in @('.', '..') -or $bucket.id -match '[/\\]') { throw 'Unsupported Storage bucket path.' }
        $type = $bucket.PSObject.Properties['type']
        $versioning = $bucket.PSObject.Properties['versioning_status']
        if (($type -and $type.Value -and $type.Value -ne 'STANDARD') -or
            ($versioning -and $versioning.Value -and $versioning.Value -ne 'DISABLED')) {
            throw 'Versioned or nonstandard Storage buckets need a provider-specific capture.'
        }
        $keys = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
        $seenFolders = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
        $folders = [System.Collections.Generic.Queue[string]]::new()
        $folders.Enqueue('')
        while ($folders.Count -gt 0) {
            $prefix = $folders.Dequeue()
            for ($offset = 0; ; $offset += $pageSize) {
                $body = @{
                    prefix = $prefix
                    limit = $pageSize
                    offset = $offset
                    sortBy = @{column='name'; order='asc'}
                } | ConvertTo-Json -Compress
                $page = @(Read-StorageJson $Client "object/list/$bucketPath" $body)
                foreach ($entry in $page) {
                    $nameField = $entry.PSObject.Properties['name']
                    if (-not $nameField) { throw 'Storage returned an object entry without a name.' }
                    $name = [string]$nameField.Value
                    if (-not $name -or $name -in @('.', '..') -or $name -match '[/\\]') {
                        throw 'Unsupported Storage object path.'
                    }
                    $objectKey = if ($prefix) { "$prefix/$name" } else { $name }
                    $idField = $entry.PSObject.Properties['id']
                    $metadataField = $entry.PSObject.Properties['metadata']
                    if (-not $idField -or -not $idField.Value) {
                        if ($metadataField -and $null -ne $metadataField.Value) { throw 'Invalid or duplicated Storage object inventory.' }
                        if (-not $seenFolders.Add($objectKey)) { throw 'Duplicated Storage folder.' }
                        $folders.Enqueue($objectKey)
                        continue
                    }
                    $metadata = if ($metadataField) { $metadataField.Value }
                    $size = if ($null -ne $metadata) { $metadata.PSObject.Properties['size'] }
                    if (-not $keys.Add($objectKey) -or -not $size -or $null -eq $size.Value -or [long]$size.Value -lt 0) {
                        throw 'Invalid or duplicated Storage object inventory.'
                    }
                    $etag = $metadata.PSObject.Properties['eTag']
                    $updatedAt = $entry.PSObject.Properties['updated_at']
                    $objects.Add([pscustomobject][ordered]@{
                        bucket = [string]$bucket.id
                        key = $objectKey
                        bytes = [long]$size.Value
                        id = [string]$idField.Value
                        updatedAt = if ($updatedAt) { $updatedAt.Value } else { $null }
                        etag = if ($etag) { [string]$etag.Value } else { '' }
                    })
                }
                if ($page.Count -lt $pageSize) { break }
            }
        }
    }
    return @{buckets=$buckets.ToArray(); objects=$objects.ToArray()}
}

function Save-StorageObject([System.Net.Http.HttpClient]$Client, $Object, [string]$Destination) {
    $bucket = [Uri]::EscapeDataString($Object.bucket)
    $key = ($Object.key.Split('/') | ForEach-Object { [Uri]::EscapeDataString($_) }) -join '/'
    $response = $Client.GetAsync("object/authenticated/$bucket/$key", [System.Net.Http.HttpCompletionOption]::ResponseHeadersRead).GetAwaiter().GetResult()
    try {
        if (-not $response.IsSuccessStatusCode) { throw "Storage HTTP $([int]$response.StatusCode)" }
        $etag = $response.Headers.ETag
        if ($Object.etag -and $etag -and $Object.etag.Trim('"') -cne $etag.Tag.Trim('"')) {
            throw 'Storage object changed after listing.'
        }
        $file = [IO.File]::Open($Destination, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::None)
        try { $response.Content.CopyToAsync($file).GetAwaiter().GetResult() | Out-Null }
        finally { $file.Dispose() }
        if ((Get-Item -LiteralPath $Destination).Length -ne $Object.bytes) { throw 'Downloaded object size mismatch.' }
    } finally { $response.Dispose() }
}

if ($MyInvocation.InvocationName -eq '.') { return }

$stage = 'encrypted destination'
$client = $null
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
    $indexPath = Join-Path $backup.FullName 'storage-index.json'
    $filesPath = Join-Path $backup.FullName 'storage'
    if ((Test-Path -LiteralPath $indexPath) -or (Test-Path -LiteralPath $filesPath)) { throw 'Storage capture already exists.' }

    $stage = 'Storage key input'
    $key = Read-ExistingStorageKey
    $handler = [System.Net.Http.HttpClientHandler]::new()
    $handler.AllowAutoRedirect = $false
    $client = [System.Net.Http.HttpClient]::new($handler)
    $client.BaseAddress = [Uri]$storageUrl
    $client.DefaultRequestHeaders.Add('apikey', $key)
    $client.DefaultRequestHeaders.Authorization = [System.Net.Http.Headers.AuthenticationHeaderValue]::new('Bearer', $key)
    $client.DefaultRequestHeaders.UserAgent.ParseAdd('AKExplained-OwnerBackup/1.0')
    Remove-Variable key

    $stage = 'Storage inventory'
    $start = [DateTime]::UtcNow.ToString('o')
    $first = Read-StorageSnapshot $client
    $work = Join-Path $root.FullName ('AK-StorageWork-' + [Guid]::NewGuid().ToString('N'))
    $workFiles = Join-Path $work 'storage'
    New-Item -ItemType Directory -Path $workFiles | Out-Null
    $entries = [System.Collections.Generic.List[object]]::new()
    $stage = 'Storage object download'
    foreach ($object in $first.objects) {
        $name = '{0:D8}.bin' -f ($entries.Count + 1)
        $local = Join-Path $workFiles $name
        Save-StorageObject $client $object $local
        $entries.Add([pscustomobject][ordered]@{
            bucket=$object.bucket
            key=$object.key
            path="storage/$name"
            bytes=$object.bytes
            sha256=(Get-FileHash -LiteralPath $local -Algorithm SHA256).Hash.ToLowerInvariant()
            sourceUpdatedAt=$object.updatedAt
            sourceEtag=$object.etag
        })
    }

    $stage = 'Storage inventory reconciliation'
    $last = Read-StorageSnapshot $client
    if ((ConvertTo-Json $first -Depth 20 -Compress) -cne (ConvertTo-Json $last -Depth 20 -Compress)) {
        throw 'Storage inventory changed during capture.'
    }
    $finish = [DateTime]::UtcNow.ToString('o')
    $index = [ordered]@{
        expectedCount=$entries.Count
        buckets=$first.buckets
        objects=$entries.ToArray()
        startedUtc=$start
        finishedUtc=$finish
    }
    $draft = Join-Path $work 'storage-index.json'
    [IO.File]::WriteAllText($draft, (ConvertTo-Json $index -Depth 20), [Text.UTF8Encoding]::new($false))
    [IO.Directory]::Move($workFiles, $filesPath)
    try { [IO.File]::Move($draft, $indexPath) }
    catch {
        [IO.Directory]::Move($filesPath, $workFiles)
        throw
    }
    Write-Host "AK_STORAGE_CAPTURE_OK | buckets=$($first.buckets.Count) | objects=$($entries.Count) | started=$start | finished=$finish"
    Write-Host 'Keep the Storage files and inventory on the encrypted volume.'
} catch {
    $status = if ($_.Exception.Message -match '^Storage HTTP [1-5]\d\d\z') {
        " | $($_.Exception.Message)"
    } else {
        " | $($_.Exception.GetType().Name) | line=$($_.InvocationInfo.ScriptLineNumber)"
    }
    Write-Host "STORAGE BACKUP STOPPED ($stage)$status" -ForegroundColor Red
    exit 1
} finally {
    if ($client) { $client.Dispose() }
    Remove-Variable key -ErrorAction SilentlyContinue
}
