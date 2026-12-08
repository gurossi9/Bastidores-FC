-- ═══════════════════════════════════════════════════════════════════════════
-- BASTIDORES FC — Schema Supabase (Auth + Cloud Save)
-- Rode inteiro no Supabase → SQL Editor. É idempotente: pode rodar de novo.
-- ═══════════════════════════════════════════════════════════════════════════

-- ───────────────────────────── PERFIS ─────────────────────────────
create table if not exists public.profiles (
  id                uuid primary key references auth.users (id) on delete cascade,
  username          text check (username is null or char_length(username) between 2 and 40),
  avatar_url        text check (avatar_url is null or (char_length(avatar_url) <= 500 and avatar_url ~ '^https://')),
  accepted_terms_at timestamptz,
  terms_version     text check (terms_version is null or char_length(terms_version) <= 20),
  updated_at        timestamptz not null default now()
);

-- Nome de usuário sem tags HTML nem caracteres de controle (defesa em profundidade contra XSS).
alter table public.profiles drop constraint if exists profiles_username_safe;
alter table public.profiles add constraint profiles_username_safe
  check (username is null or username !~ '[<>[:cntrl:]]');

-- ───────────────────────────── SAVES NA NUVEM ─────────────────────────────
create table if not exists public.game_saves (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  slot_number smallint not null check (slot_number between 1 and 3),
  save_data   jsonb not null,
  checksum    text not null check (checksum ~ '^[0-9a-f]{64}$'),
  version     integer not null default 1 check (version between 1 and 1000),
  updated_at  timestamptz not null default now(),
  constraint game_saves_user_slot_key unique (user_id, slot_number),
  -- Proteção contra abuso: save de no máximo ~500 KB.
  constraint game_saves_size_limit check (pg_column_size(save_data) < 512000),
  constraint game_saves_is_object check (jsonb_typeof(save_data) = 'object')
);

create index if not exists game_saves_user_idx on public.game_saves (user_id);

-- ───────────────────────────── RLS ─────────────────────────────
alter table public.profiles   enable row level security;
alter table public.game_saves enable row level security;
alter table public.profiles   force row level security;
alter table public.game_saves force row level security;

drop policy if exists "profiles: dono lê"      on public.profiles;
drop policy if exists "profiles: dono cria"    on public.profiles;
drop policy if exists "profiles: dono altera"  on public.profiles;
drop policy if exists "profiles: dono apaga"   on public.profiles;
create policy "profiles: dono lê"     on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profiles: dono cria"   on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles: dono altera" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "profiles: dono apaga"  on public.profiles for delete to authenticated using ((select auth.uid()) = id);

drop policy if exists "saves: dono lê"     on public.game_saves;
drop policy if exists "saves: dono cria"   on public.game_saves;
drop policy if exists "saves: dono altera" on public.game_saves;
drop policy if exists "saves: dono apaga"  on public.game_saves;
create policy "saves: dono lê"     on public.game_saves for select to authenticated using ((select auth.uid()) = user_id);
create policy "saves: dono cria"   on public.game_saves for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "saves: dono altera" on public.game_saves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "saves: dono apaga"  on public.game_saves for delete to authenticated using ((select auth.uid()) = user_id);

-- Visitantes anônimos não tocam em nada.
revoke all on public.profiles   from anon;
revoke all on public.game_saves from anon;
grant select, insert, update, delete on public.profiles   to authenticated;
grant select, insert, update, delete on public.game_saves to authenticated;

-- ───────────────────────────── ANTI-SPAM DE ESCRITA ─────────────────────────────
-- Intervalo mínimo de 10 s entre gravações do mesmo slot; o horário é sempre o do servidor
-- (o cliente não consegue forjar updated_at) e a versão sobe sozinha.
create or replace function public.game_saves_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if new.user_id <> old.user_id or new.slot_number <> old.slot_number then
      raise exception 'Não é permitido mover um save para outro dono ou slot.' using errcode = '42501';
    end if;
    if now() - old.updated_at < interval '10 seconds' then
      raise exception 'rate_limited: aguarde alguns segundos entre gravações na nuvem.' using errcode = 'P0001';
    end if;
    new.version := old.version + 1;
  else
    -- Limite de saves por conta (os 3 slots).
    if (select count(*) from public.game_saves where user_id = new.user_id) >= 3 then
      raise exception 'Limite de 3 slots por conta.' using errcode = 'P0001';
    end if;
    new.version := 1;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists game_saves_guard on public.game_saves;
create trigger game_saves_guard
  before insert or update on public.game_saves
  for each row execute function public.game_saves_guard();

create or replace function public.profiles_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and now() - old.updated_at < interval '2 seconds' then
    raise exception 'rate_limited: aguarde para alterar o perfil de novo.' using errcode = 'P0001';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch
  before update on public.profiles
  for each row execute function public.profiles_touch();

-- ───────────────────────────── PERFIL AUTOMÁTICO NO CADASTRO ─────────────────────────────
-- Cria o perfil quando a conta nasce (e-mail ou Google), copiando nome, foto e o aceite dos termos
-- enviados no cadastro (raw_user_meta_data).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  clean_name text;
  avatar text;
begin
  clean_name := left(regexp_replace(coalesce(meta->>'username', meta->>'full_name', meta->>'name', ''), '[<>[:cntrl:]]', '', 'g'), 40);
  if char_length(clean_name) < 2 then clean_name := null; end if;
  avatar := meta->>'avatar_url';
  if avatar is null or avatar !~ '^https://' or char_length(avatar) > 500 then avatar := null; end if;
  insert into public.profiles (id, username, avatar_url, accepted_terms_at, terms_version)
  values (
    new.id,
    clean_name,
    avatar,
    case when meta ? 'accepted_terms_at' then (meta->>'accepted_terms_at')::timestamptz else null end,
    left(meta->>'terms_version', 20)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────────── LGPD: EXCLUIR A PRÓPRIA CONTA ─────────────────────────────
-- Apaga o usuário logado de auth.users; perfis e saves somem em cascata (on delete cascade).
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Faça login para excluir a conta.' using errcode = '42501';
  end if;
  delete from public.game_saves where user_id = uid;
  delete from public.profiles where id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
