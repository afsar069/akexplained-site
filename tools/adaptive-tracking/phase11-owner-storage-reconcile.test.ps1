$ErrorActionPreference = 'Stop'
. "$PSScriptRoot/phase11-owner-storage-reconcile.ps1"

$root = Join-Path ([IO.Path]::GetTempPath()) ('ak-storage-reconcile-' + [Guid]::NewGuid())
$files = Join-Path $root 'storage'
New-Item -ItemType Directory -Path $files | Out-Null
try {
    $data = Join-Path $root 'data.sql'
    [IO.File]::WriteAllLines($data, [string[]]@(
        'COPY "public"."ignored" ("body") FROM stdin;',
        'COPY "storage"."objects" ("name") FROM stdin;',
        '\.',
        'COPY "storage"."buckets" ("id", "public") FROM stdin;',
        "private`tf",
        "empty`tt",
        '\.',
        'COPY storage.objects (bucket_id, name, metadata, updated_at) FROM stdin;',
        (('private','mixed/A.txt','{"size":1,"eTag":"abc"}','2026-12-11 09:00:00+00') -join "`t"),
        (('private','mixed/a\t.txt','{"size":0}','2026-12-11 09:00:00+00') -join "`t"),
        '\.'
    ))
    $inventory = @{status='DB_EXPORT_ONLY'; files=@(@{file='data.sql'; sha256=(Get-FileHash $data -Algorithm SHA256).Hash})}
    [IO.File]::WriteAllText((Join-Path $root 'database-export-inventory.json'), (ConvertTo-Json $inventory -Depth 5))
    [IO.File]::WriteAllBytes((Join-Path $files '00000001.bin'), [byte[]]@(42))
    [IO.File]::WriteAllBytes((Join-Path $files '00000002.bin'), [byte[]]@())
    $index = @{
        expectedCount=2
        buckets=@(@{id='empty'; public=$true}, @{id='private'; public=$false})
        objects=@(
            @{bucket='private'; key='mixed/A.txt'; path='storage/00000001.bin'; bytes=1; sourceEtag='"abc"'; sourceUpdatedAt='2026-12-11T09:00:00Z'},
            @{bucket='private'; key="mixed/a`t.txt"; path='storage/00000002.bin'; bytes=0; sourceEtag=''; sourceUpdatedAt='2026-12-11T09:00:00Z'}
        )
    }
    foreach ($entry in $index.objects) {
        $entry.sha256 = (Get-FileHash (Join-Path $root $entry.path) -Algorithm SHA256).Hash
    }
    $indexPath = Join-Path $root 'storage-index.json'
    [IO.File]::WriteAllText($indexPath, (ConvertTo-Json $index -Depth 5))
    $match = Compare-StorageBackup $root
    if ($match.databaseBuckets -ne 2 -or $match.databaseObjects -ne 2 -or $match.onlyStorage -or
        $match.onlyDatabase -or $match.objectMetadataDifferences -or $match.bucketDifferences) {
        throw 'Matching COPY and Storage inventories did not reconcile.'
    }

    $index.objects[1].key = 'new-object'
    [IO.File]::WriteAllText($indexPath, (ConvertTo-Json $index -Depth 5))
    $drift = Compare-StorageBackup $root
    if ($drift.onlyDatabase -ne 1 -or $drift.onlyStorage -ne 1) { throw 'Storage capture drift was missed.' }

    [IO.File]::WriteAllBytes((Join-Path $files '00000001.bin'), [byte[]]@(43))
    try {
        Compare-StorageBackup $root | Out-Null
        throw 'Changed Storage file was unexpectedly accepted.'
    } catch {
        if ($_.Exception.Message -ne 'Storage file failed its saved size or SHA-256 check.') { throw }
    }
    Write-Host 'PHASE11_OWNER_STORAGE_RECONCILIATION_OK (synthetic data only)'
} finally { Remove-Item -LiteralPath $root -Recurse -Force }
