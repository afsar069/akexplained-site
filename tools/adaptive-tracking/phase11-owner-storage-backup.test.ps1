$ErrorActionPreference = 'Stop'
. "$PSScriptRoot/phase11-owner-storage-backup.ps1"

$pageSize = 1
$privateBucket = [pscustomobject]@{id='private'; public=$false; type='STANDARD'; versioning_status='DISABLED'}
function Read-StorageJson($Client, [string]$Path, [string]$Body) {
    if ($Path -like 'bucket?*') {
        $offset = [int]([regex]::Match($Path, 'offset=(\d+)').Groups[1].Value)
        @([pscustomobject]@{id='empty'; public=$false}, $privateBucket) | Select-Object -Skip $offset -First $pageSize
        return
    }
    $request = ConvertFrom-Json $Body
    if ($Path -ceq 'object/list/private' -and $request.prefix -ceq '' -and $request.offset -eq 0) {
        return [pscustomobject]@{name='folder'; id=$null; metadata=$null}
    }
    if ($Path -ceq 'object/list/private' -and $request.prefix -ceq 'folder') {
        @(
            [pscustomobject]@{name='A.txt'; id='one'; metadata=[pscustomobject]@{size=1}; updated_at='synthetic'},
            [pscustomobject]@{name='a.txt'; id='two'; metadata=[pscustomobject]@{size=0}; updated_at='synthetic'}
        ) | Select-Object -Skip $request.offset -First $pageSize
    }
}
$snapshot = Read-StorageSnapshot $null
if ($snapshot.buckets.Count -ne 2 -or $snapshot.objects.Count -ne 2 -or
    $snapshot.objects[0].key -cne 'folder/A.txt' -or $snapshot.objects[1].key -cne 'folder/a.txt' -or
    $snapshot.objects[1].bytes -ne 0) {
    throw 'Storage inventory lost an empty bucket, nested key, case distinction or zero-byte object.'
}
$privateBucket.versioning_status = 'ENABLED'
try {
    Read-StorageSnapshot $null | Out-Null
    throw 'Versioned bucket incorrectly accepted.'
} catch {
    if ($_.Exception.Message -ne 'Versioned or nonstandard Storage buckets need a provider-specific capture.') { throw }
}
Write-Host 'PHASE11_OWNER_STORAGE_INVENTORY_OK (synthetic objects only)'
