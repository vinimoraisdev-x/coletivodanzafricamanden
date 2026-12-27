-- Schema do CMS DanzÁfrica Mandén.
-- Execute no SQL Editor do projeto Supabase antes da carga inicial.

create table if not exists public.site (
  id smallint primary key default 1 check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.equipe (
  id uuid primary key default gen_random_uuid(),
  position integer not null,
  data jsonb not null
);

create table if not exists public.mestres (
  id uuid primary key default gen_random_uuid(),
  position integer not null,
  data jsonb not null
);

create table if not exists public.ritmos (
  id uuid primary key default gen_random_uuid(),
  position integer not null,
  data jsonb not null
);

create table if not exists public.eventos (
  id uuid primary key default gen_random_uuid(),
  position integer not null,
  data jsonb not null
);

create table if not exists public.noticias (
  id uuid primary key default gen_random_uuid(),
  position integer not null,
  data jsonb not null
);

create table if not exists public.formacoes (
  id uuid primary key default gen_random_uuid(),
  position integer not null,
  data jsonb not null
);

create table if not exists public.albuns (
  id uuid primary key default gen_random_uuid(),
  position integer not null,
  data jsonb not null
);

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  position integer not null,
  data jsonb not null
);

create table if not exists public.mensagens (
  id text primary key,
  name text not null,
  email text not null,
  subject text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.usuarios (
  id text primary key,
  username text not null unique,
  name text not null,
  email text not null default '',
  role text not null check (role in ('admin', 'editor')),
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.recuperacoes (
  id text primary key,
  user_id text not null references public.usuarios (id) on delete cascade,
  username text not null,
  created_at timestamptz not null default now(),
  status text not null check (status in ('pendente', 'resolvido'))
);

create index if not exists equipe_position_idx on public.equipe (position);
create index if not exists mestres_position_idx on public.mestres (position);
create index if not exists ritmos_position_idx on public.ritmos (position);
create index if not exists eventos_position_idx on public.eventos (position);
create index if not exists noticias_position_idx on public.noticias (position);
create index if not exists formacoes_position_idx on public.formacoes (position);
create index if not exists albuns_position_idx on public.albuns (position);
create index if not exists videos_position_idx on public.videos (position);
create index if not exists mensagens_created_at_idx on public.mensagens (created_at desc);
create index if not exists recuperacoes_status_idx on public.recuperacoes (status);

alter table public.site enable row level security;
alter table public.equipe enable row level security;
alter table public.mestres enable row level security;
alter table public.ritmos enable row level security;
alter table public.eventos enable row level security;
alter table public.noticias enable row level security;
alter table public.formacoes enable row level security;
alter table public.albuns enable row level security;
alter table public.videos enable row level security;
alter table public.mensagens enable row level security;
alter table public.usuarios enable row level security;
alter table public.recuperacoes enable row level security;

drop policy if exists "site public read" on public.site;
drop policy if exists "equipe public read" on public.equipe;
drop policy if exists "mestres public read" on public.mestres;
drop policy if exists "ritmos public read" on public.ritmos;
drop policy if exists "eventos public read" on public.eventos;
drop policy if exists "noticias public read" on public.noticias;
drop policy if exists "formacoes public read" on public.formacoes;
drop policy if exists "albuns public read" on public.albuns;
drop policy if exists "videos public read" on public.videos;

create policy "site public read" on public.site for select using (true);
create policy "equipe public read" on public.equipe for select using (true);
create policy "mestres public read" on public.mestres for select using (true);
create policy "ritmos public read" on public.ritmos for select using (true);
create policy "eventos public read" on public.eventos for select using (true);
create policy "noticias public read" on public.noticias for select using (true);
create policy "formacoes public read" on public.formacoes for select using (true);
create policy "albuns public read" on public.albuns for select using (true);
create policy "videos public read" on public.videos for select using (true);

create or replace function public.replace_collection(target text, payload jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  item jsonb;
  idx integer := 0;
begin
  if target not in (
    'equipe',
    'mestres',
    'ritmos',
    'eventos',
    'noticias',
    'formacoes',
    'albuns',
    'videos'
  ) then
    raise exception 'Coleção inválida';
  end if;

  if jsonb_typeof(payload) <> 'array' then
    raise exception 'A coleção precisa ser uma lista';
  end if;

  execute format('delete from public.%I where true', target);

  for item in
    select value from jsonb_array_elements(payload)
  loop
    execute format(
      'insert into public.%I (position, data) values ($1, $2)',
      target
    )
    using idx, item;
    idx := idx + 1;
  end loop;
end;
$$;

revoke all on function public.replace_collection(text, jsonb) from public;
grant execute on function public.replace_collection(text, jsonb) to service_role;

grant usage on schema public to anon, authenticated, service_role;
grant select on all tables in schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;
grant execute on all functions in schema public to service_role;

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "media public read" on storage.objects;
create policy "media public read"
on storage.objects
for select
using (bucket_id = 'media');
