-- Empty Cloudflare D1 binding PUBLISHER. No browser grants or public bucket.
create table if not exists works(
 id text primary key, owner text not null, kind text not null, title text not null,
 created integer not null, state text not null, manuscript text, card text, published integer,
 views integer not null default 0
);
create index if not exists by_owner on works(owner,created desc);
create index if not exists by_publication on works(state,published desc,id desc);
create index if not exists by_kind on works(state,kind,published desc,id desc);
create table if not exists reactions(
 work text not null, actor text not null, kind text not null, created integer not null,
 primary key(work,kind,actor)
);
create index if not exists bookshelf on reactions(actor,kind,created desc);
create table if not exists comments(
 id integer primary key autoincrement, work text not null, actor text not null,
 body text not null, parent integer, created integer not null, state text not null
);
create index if not exists thread on comments(work,state,id desc);
create index if not exists moderation on comments(state,id desc);
create table if not exists throttle(k text primary key,n integer not null,expires integer not null);
create index if not exists expiry on throttle(expires);
