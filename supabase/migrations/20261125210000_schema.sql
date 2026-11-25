-- Planner tables. Only the Supabase Auth user englishclasseswcami@gmail.com
-- can read or write them. Run this before the seed file.
-- No login is created here. Cami creates hers from the app.

create table if not exists public.posts (
  id text primary key,
  date date not null,
  format text not null check (format in ('video', 'carrusel')),
  pilar text not null default '',
  gancho text not null default '',
  descripcion text not null default '',
  laminas text not null default '',
  cta text not null default '',
  notas text not null default '',
  status text not null check (status in (
    'idea',
    'grabado',
    'publicado_tiktok',
    'publicado_ig',
    'publicado_ambas'
  )),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ideas (
  id text primary key,
  format text not null default '' check (format in ('', 'video', 'carrusel')),
  pilar text not null default '',
  gancho text not null default '',
  descripcion text not null default '',
  laminas text not null default '',
  cta text not null default '',
  notas text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_date on public.posts (date);
create index if not exists posts_status on public.posts (status);

alter table public.posts enable row level security;
alter table public.ideas enable row level security;

drop policy if exists posts_owner on public.posts;
create policy posts_owner on public.posts
  for all
  to authenticated
  using (auth.email() = 'englishclasseswcami@gmail.com')
  with check (auth.email() = 'englishclasseswcami@gmail.com');

drop policy if exists ideas_owner on public.ideas;
create policy ideas_owner on public.ideas
  for all
  to authenticated
  using (auth.email() = 'englishclasseswcami@gmail.com')
  with check (auth.email() = 'englishclasseswcami@gmail.com');

revoke all on public.posts from public, anon;
revoke all on public.ideas from public, anon;
grant select, insert, update, delete on public.posts to authenticated;
grant select, insert, update, delete on public.ideas to authenticated;

create or replace function public.assign_idea(idea_id text, new_date date)
returns public.posts
language plpgsql
security invoker
set search_path = public
as $$
declare
  source public.ideas;
  created public.posts;
  chosen text;
begin
  if auth.email() is distinct from 'englishclasseswcami@gmail.com' then
    raise exception 'not allowed';
  end if;

  select * into source from public.ideas where id = idea_id;
  if not found then
    raise exception 'idea not found';
  end if;

  chosen := source.format;
  if chosen not in ('video', 'carrusel') then
    chosen := case extract(isodow from new_date)
      when 1 then 'video'
      when 3 then 'carrusel'
      when 5 then 'video'
      else 'video'
    end;
  end if;

  insert into public.posts (
    id, date, format, pilar, gancho, descripcion, laminas, cta, notas, status, created_at, updated_at
  ) values (
    gen_random_uuid()::text,
    new_date,
    chosen,
    source.pilar,
    source.gancho,
    source.descripcion,
    source.laminas,
    source.cta,
    source.notas,
    'idea',
    now(),
    now()
  )
  returning * into created;

  delete from public.ideas where id = idea_id;
  return created;
end;
$$;

revoke all on function public.assign_idea(text, date) from public, anon;
grant execute on function public.assign_idea(text, date) to authenticated;
