-- Synthetic schema for disposable vanilla PostgreSQL CI only. NOT Supabase Storage.
\set ON_ERROR_STOP on
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create role supabase_auth_admin nologin;
create schema auth;
create table auth.users(id uuid primary key,email text,raw_user_meta_data jsonb);
create table public.profiles(id uuid primary key references auth.users(id) on delete cascade,display_name text,avatar_id text,photo_path text);
create schema storage;
create table storage.buckets(id text primary key,public boolean,file_size_limit bigint,allowed_mime_types text[]);
insert into storage.buckets values('quote-wall',false,16384,array['application/json']);
grant usage on schema public to anon,authenticated,service_role;
grant usage on schema auth to service_role;
grant select on auth.users to service_role;
grant usage on schema public,auth to supabase_auth_admin;
grant select,delete on auth.users to supabase_auth_admin;
