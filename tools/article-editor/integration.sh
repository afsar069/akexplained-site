#!/usr/bin/env bash
# Only disposable local containers and generated test credentials.
set -euo pipefail
cd "$(dirname "$0")"
name="ak-writer-$(openssl rand -hex 5)"
jwt=$(openssl rand -hex 36)
pw=$(openssl rand -hex 16)
docker network create "$name" >/dev/null
cleanup() {
  docker rm -fv "$name-auth" "$name-rest" "$name-db" >/dev/null 2>&1 || true
  docker network rm "$name" >/dev/null
}
trap cleanup EXIT
docker run -d --network "$name" --name "$name-db" -e POSTGRES_PASSWORD="$pw" postgres:16-alpine >/dev/null
sql() { docker exec -i "$name-db" psql -q -U postgres -v ON_ERROR_STOP=1; }
for i in {1..45}; do
  if docker exec "$name-db" pg_isready -h 127.0.0.1 -U postgres >/dev/null; then break; fi
  sleep 1
done
sql <<SQL
create role authenticated nologin;
create role anon nologin;
create role api login noinherit password '$pw';
grant authenticated,anon to api;
create role auth_service login password '$pw';
create schema auth authorization auth_service;
alter role auth_service set search_path=auth;

SQL
docker run -d --network "$name" --name "$name-auth" -p 127.0.0.1::9999 \
  -e API_EXTERNAL_URL=http://localhost -e GOTRUE_API_HOST=0.0.0.0 -e GOTRUE_API_PORT=9999 \
  -e GOTRUE_DB_DRIVER=postgres -e "GOTRUE_DB_DATABASE_URL=postgres://auth_service:$pw@$name-db:5432/postgres?sslmode=disable" \
  -e GOTRUE_SITE_URL=http://localhost -e GOTRUE_JWT_SECRET="$jwt" -e GOTRUE_JWT_AUD=authenticated \
  -e GOTRUE_JWT_DEFAULT_GROUP_NAME=authenticated -e GOTRUE_MAILER_AUTOCONFIRM=true \
  -e GOTRUE_EXTERNAL_EMAIL_ENABLED=true supabase/gotrue:v2.177.0 >/dev/null
docker run -d --network "$name" --name "$name-rest" -p 127.0.0.1::3000 \
  -e "PGRST_DB_URI=postgres://api:$pw@$name-db:5432/postgres" -e PGRST_JWT_SECRET="$jwt" \
  -e PGRST_DB_ANON_ROLE=anon postgrest/postgrest:v12.2.12 >/dev/null
AUTH_URL=http://$(docker port "$name-auth" 9999/tcp)
REST_URL=http://$(docker port "$name-rest" 3000/tcp)
export AUTH_URL REST_URL
export TEST_PASSWORD=$(openssl rand -hex 18)
for endpoint in "$AUTH_URL/health" "$REST_URL/"; do
  curl --retry 12 --retry-delay 1 --retry-all-errors -fs "$endpoint" >/dev/null || { docker logs "$name-auth" 2>&1 |tail -3 | sed "s/$pw/***/g"; exit 1; }
done
for role in owner learner; do
  curl -fsS "$AUTH_URL/signup" -H 'Content-Type: application/json' -d "{\"email\":\"$role@example.org\",\"password\":\"$TEST_PASSWORD\"}" >/dev/null
done
sql <<'SQL'
create or replace function auth.uid() returns uuid language sql stable as
  'select (current_setting(''request.jwt.claims'',true)::json ->> ''sub'')::uuid';
grant usage on schema auth to authenticated;
create table public.paper_admins(user_id uuid primary key);
alter table public.paper_admins enable row level security;
grant select on public.paper_admins to authenticated;
create policy paper_admins_read_own on public.paper_admins for select to authenticated using (user_id=auth.uid());
insert into public.paper_admins select id from auth.users where email='owner@example.org';
SQL
echo 'Disposable Auth, Postgres and PostgREST ready'
node integration.cjs
