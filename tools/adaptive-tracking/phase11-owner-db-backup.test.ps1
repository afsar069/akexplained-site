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
