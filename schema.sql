begin;
create table public.entries (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 mood int not null check (mood between 0 and 4),
 stress int not null check (stress between 1 and 5),
 energy int not null check (energy between 0 and 100)
);
create table public.notes (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 body text not null check (length(trim(body)) between 1 and 2000)
);
create table public.posts (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 body text not null check (length(trim(body)) between 1 and 1500),
 tag text not null check (tag in ('Учёба','Усталость','Поддержка'))
);
alter table public.entries enable row level security;
alter table public.notes enable row level security;
alter table public.posts enable row level security;
revoke all on public.entries,public.notes,public.posts from public,anon,authenticated;
grant select(id,created_at,mood,stress,energy),insert(mood,stress,energy) on public.entries to authenticated;
grant select(id,created_at,body),insert(body) on public.notes to authenticated;
grant select(id,created_at,body,tag),insert(body,tag) on public.posts to authenticated;
create policy own_entries on public.entries for all to authenticated using (owner_id=(select auth.uid())) with check (owner_id=(select auth.uid()));
create policy own_notes on public.notes for all to authenticated using (owner_id=(select auth.uid())) with check (owner_id=(select auth.uid()));
create policy shared_posts on public.posts for select to authenticated using (true);
create policy submit_posts on public.posts for insert to authenticated with check (true);
commit;
