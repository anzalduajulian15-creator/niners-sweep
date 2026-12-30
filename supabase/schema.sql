-- Niners Sweep online features: leaderboards, Pick'em standings, progress sync and device linking.
-- This is the setup that runs on the project's Supabase database (project "niners-sweep").
-- It's kept here for reference and so the database can be rebuilt. Run it once in the Supabase SQL editor.
--
-- How it stays safe:
--   * The tables live in a private schema ("ns") that the public API can't reach at all.
--   * The app can only call the public ns_* functions below, which check every input.
--   * Each device has a random 64-character key that stays on the device; the database stores only its SHA-256 hash.
--   * Scores are capped per game, limited to one every 15 seconds and 300 a day per player.

create extension if not exists pgcrypto with schema extensions;
create schema if not exists ns;
revoke all on schema ns from public, anon, authenticated;

create table ns.profiles(
  id uuid primary key default gen_random_uuid(),
  name text,
  hidden boolean not null default false,
  progress jsonb,
  progress_at timestamptz,
  pk_w int not null default 0,
  pk_l int not null default 0,
  created_at timestamptz not null default now()
);
create unique index profiles_name_uq on ns.profiles (lower(name)) where name is not null;

create table ns.devices(
  secret_hash bytea primary key,
  profile_id uuid not null references ns.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  link_tries int not null default 0,
  link_tries_at timestamptz
);
create index on ns.devices(profile_id);

create table ns.scores(
  id bigint generated always as identity primary key,
  profile_id uuid not null references ns.profiles(id) on delete cascade,
  game text not null check (game in ('blitz','gaunt','kick')),
  score int not null,
  week date not null,
  created_at timestamptz not null default now()
);
create index on ns.scores(game, week, score desc);
create index on ns.scores(game, score desc);
create index on ns.scores(profile_id, created_at desc);

create table ns.link_codes(
  code text primary key,
  profile_id uuid not null references ns.profiles(id) on delete cascade,
  expires_at timestamptz not null
);

create table ns.blocked_words(word text primary key);

alter table ns.profiles enable row level security;
alter table ns.devices enable row level security;
alter table ns.scores enable row level security;
alter table ns.link_codes enable row level security;
alter table ns.blocked_words enable row level security;

-- ===== internal helpers (the app can't call these) =====
create or replace function ns.week_of(t timestamptz) returns date language sql immutable
  set search_path = '' as $$ select date_trunc('week', t at time zone 'America/New_York')::date $$;

create or replace function ns.device(p_secret text) returns ns.devices language plpgsql
  security definer set search_path = '' as $$
declare d ns.devices; h bytea;
begin
  if p_secret is null or length(p_secret) < 32 or length(p_secret) > 128 then raise exception 'bad device key'; end if;
  h := extensions.digest(p_secret, 'sha256');
  select * into d from ns.devices where secret_hash = h;
  if not found then
    -- global brake on mass sign-ups: at most 300 new devices per 10 minutes
    if (select count(*) from ns.devices where created_at > now() - interval '10 minutes') >= 300 then raise exception 'busy, try later'; end if;
    with p as (insert into ns.profiles default values returning id)
    insert into ns.devices(secret_hash, profile_id) select h, id from p returning * into d;
  else
    update ns.devices set last_seen = now() where secret_hash = h and last_seen < now() - interval '1 minute';
  end if;
  return d;
end $$;
revoke all on function ns.device(text) from public, anon, authenticated;

create or replace function ns.clean_name(p text) returns text language plpgsql
  security definer set search_path = '' as $$
declare n text; flat text;
begin
  n := btrim(regexp_replace(coalesce(p,''), '\s+', ' ', 'g'));
  if length(n) < 2 or length(n) > 20 then raise exception 'Names need 2 to 20 characters.'; end if;
  if n !~ '^[A-Za-z0-9 ._''-]+$' then raise exception 'Use letters, numbers, spaces, periods, dashes or apostrophes.'; end if;
  flat := regexp_replace(translate(lower(n), '013457@$', 'oieastas'), '[^a-z]', '', 'g');
  if exists (select 1 from ns.blocked_words w where position(w.word in flat) > 0) then raise exception 'Please pick a different name.'; end if;
  return n;
end $$;
revoke all on function ns.clean_name(text) from public, anon, authenticated;

-- ===== functions the app calls =====
create or replace function public.ns_hello(p_secret text) returns json language plpgsql
  security definer set search_path = '' as $$
declare d ns.devices; p ns.profiles;
begin
  d := ns.device(p_secret);
  select * into p from ns.profiles where id = d.profile_id;
  return json_build_object('name', p.name, 'hidden', p.hidden, 'progress_at', p.progress_at, 'week', ns.week_of(now()));
end $$;

create or replace function public.ns_set_name(p_secret text, p_name text) returns json language plpgsql
  security definer set search_path = '' as $$
declare d ns.devices; n text;
begin
  d := ns.device(p_secret);
  n := ns.clean_name(p_name);
  if exists (select 1 from ns.profiles where lower(name) = lower(n) and id <> d.profile_id) then
    raise exception 'That name is taken. Try another.';
  end if;
  update ns.profiles set name = n where id = d.profile_id;
  return json_build_object('name', n);
end $$;

create or replace function public.ns_submit(p_secret text, p_game text, p_score int) returns json language plpgsql
  security definer set search_path = '' as $$
declare d ns.devices; mx int; recent int; today int; wk date := ns.week_of(now());
begin
  d := ns.device(p_secret);
  mx := case p_game when 'blitz' then 3000 when 'gaunt' then 5 when 'kick' then 80 end;
  if mx is null then raise exception 'unknown game'; end if;
  if p_score is null or p_score < 1 or p_score > mx then raise exception 'score out of range'; end if;
  if p_game = 'kick' and p_score % 5 <> 0 then raise exception 'score out of range'; end if;
  select count(*) filter (where created_at > now() - interval '15 seconds'),
         count(*) filter (where created_at > now() - interval '1 day')
    into recent, today from ns.scores where profile_id = d.profile_id;
  if recent > 0 then raise exception 'Too fast. Try again in a few seconds.'; end if;
  if today >= 300 then raise exception 'Daily limit reached.'; end if;
  insert into ns.scores(profile_id, game, score, week) values (d.profile_id, p_game, p_score, wk);
  -- keep the table small: only each player's best score per game per week matters
  delete from ns.scores s where s.profile_id = d.profile_id and s.game = p_game and s.week = wk
    and s.id not in (select id from ns.scores where profile_id = d.profile_id and game = p_game and week = wk order by score desc, created_at limit 1);
  return json_build_object('ok', true);
end $$;

create or replace function public.ns_board(p_game text, p_period text, p_secret text default null) returns json language plpgsql
  security definer set search_path = '' as $$
declare me uuid; wk date := ns.week_of(now()); res json;
begin
  if p_game not in ('blitz','gaunt','kick') or p_period not in ('week','all') then raise exception 'bad board'; end if;
  if p_secret is not null and length(p_secret) between 32 and 128 then
    select profile_id into me from ns.devices where secret_hash = extensions.digest(p_secret, 'sha256');
  end if;
  with best as (
    select s.profile_id, max(s.score) score, min(s.created_at) filter (where true) at
    from ns.scores s join ns.profiles p on p.id = s.profile_id
    where s.game = p_game and (p_period = 'all' or s.week = wk) and p.name is not null and not p.hidden
    group by s.profile_id),
  ranked as (select b.*, rank() over (order by b.score desc) rk, row_number() over (order by b.score desc, b.at) rn from best b)
  select json_build_object(
    'week', wk,
    'top', coalesce((select json_agg(json_build_object('r', r.rk, 'n', p.name, 's', r.score, 'me', r.profile_id = me) order by r.rn)
            from ranked r join ns.profiles p on p.id = r.profile_id where r.rn <= 25), '[]'::json),
    'me', (select json_build_object('r', r.rk, 's', r.score) from ranked r where r.profile_id = me),
    'count', (select count(*) from ranked)) into res;
  return res;
end $$;

create or replace function public.ns_pickem(p_secret text, p_w int, p_l int) returns json language plpgsql
  security definer set search_path = '' as $$
declare d ns.devices; p ns.profiles;
begin
  d := ns.device(p_secret);
  select * into p from ns.profiles where id = d.profile_id;
  if p_w < 0 or p_l < 0 or p_w + p_l > 300 then raise exception 'out of range'; end if;
  -- records only grow, by at most 20 games per update
  if p_w < p.pk_w or p_l < p.pk_l or (p_w + p_l) - (p.pk_w + p.pk_l) > 20 then raise exception 'out of range'; end if;
  update ns.profiles set pk_w = p_w, pk_l = p_l where id = d.profile_id;
  return json_build_object('ok', true);
end $$;

create or replace function public.ns_pickem_board(p_secret text default null) returns json language plpgsql
  security definer set search_path = '' as $$
declare me uuid; res json;
begin
  if p_secret is not null and length(p_secret) between 32 and 128 then
    select profile_id into me from ns.devices where secret_hash = extensions.digest(p_secret, 'sha256');
  end if;
  with ranked as (
    select id, name, pk_w, pk_l, rank() over (order by pk_w desc, pk_l asc) rk, row_number() over (order by pk_w desc, pk_l asc, created_at) rn
    from ns.profiles where name is not null and not hidden and pk_w + pk_l > 0)
  select json_build_object(
    'top', coalesce((select json_agg(json_build_object('r', rk, 'n', name, 'w', pk_w, 'l', pk_l, 'me', id = me) order by rn) from ranked where rn <= 25), '[]'::json),
    'me', (select json_build_object('r', rk, 'w', pk_w, 'l', pk_l) from ranked where id = me),
    'count', (select count(*) from ranked)) into res;
  return res;
end $$;

create or replace function public.ns_save_progress(p_secret text, p_data jsonb) returns json language plpgsql
  security definer set search_path = '' as $$
declare d ns.devices; t timestamptz := now();
begin
  d := ns.device(p_secret);
  if p_data is null or jsonb_typeof(p_data) <> 'object' or length(p_data::text) > 65536 then raise exception 'progress too large'; end if;
  update ns.profiles set progress = p_data, progress_at = t where id = d.profile_id;
  return json_build_object('at', t);
end $$;

create or replace function public.ns_load_progress(p_secret text) returns json language plpgsql
  security definer set search_path = '' as $$
declare d ns.devices; p ns.profiles;
begin
  d := ns.device(p_secret);
  select * into p from ns.profiles where id = d.profile_id;
  return json_build_object('data', p.progress, 'at', p.progress_at, 'name', p.name);
end $$;

create or replace function public.ns_link_create(p_secret text) returns json language plpgsql
  security definer set search_path = '' as $$
declare d ns.devices; c text; alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; i int;
begin
  d := ns.device(p_secret);
  delete from ns.link_codes where expires_at < now() or profile_id = d.profile_id;
  loop
    c := '';
    for i in 1..6 loop c := c || substr(alphabet, 1 + (get_byte(extensions.gen_random_bytes(1), 0) % 32), 1); end loop;
    exit when not exists (select 1 from ns.link_codes where code = c);
  end loop;
  insert into ns.link_codes(code, profile_id, expires_at) values (c, d.profile_id, now() + interval '10 minutes');
  return json_build_object('code', c, 'expires', now() + interval '10 minutes');
end $$;

create or replace function public.ns_link_claim(p_secret text, p_code text) returns json language plpgsql
  security definer set search_path = '' as $$
declare d ns.devices; target uuid; old uuid; c text := upper(regexp_replace(coalesce(p_code,''), '[^A-Za-z0-9]', '', 'g'));
begin
  d := ns.device(p_secret);
  -- 8 wrong tries per device per hour
  if d.link_tries_at is not null and d.link_tries_at > now() - interval '1 hour' and d.link_tries >= 8 then
    raise exception 'Too many tries. Wait an hour and get a new code.';
  end if;
  select profile_id into target from ns.link_codes where code = c and expires_at > now();
  if target is null then
    update ns.devices set link_tries = case when link_tries_at > now() - interval '1 hour' then link_tries + 1 else 1 end,
      link_tries_at = case when link_tries_at > now() - interval '1 hour' then link_tries_at else now() end
      where secret_hash = d.secret_hash;
    raise exception 'That code is wrong or expired.';
  end if;
  if target = d.profile_id then raise exception 'This device is already linked.'; end if;
  old := d.profile_id;
  update ns.devices set profile_id = target, link_tries = 0 where secret_hash = d.secret_hash;
  delete from ns.link_codes where code = c;
  -- drop the old profile if nothing else uses it
  delete from ns.profiles where id = old and not exists (select 1 from ns.devices where profile_id = old);
  return (select json_build_object('name', name, 'data', progress, 'at', progress_at) from ns.profiles where id = target);
end $$;

-- only these functions are open to the app
revoke all on all functions in schema public from public;
grant execute on function public.ns_hello(text), public.ns_set_name(text,text), public.ns_submit(text,text,int),
  public.ns_board(text,text,text), public.ns_pickem(text,int,int), public.ns_pickem_board(text),
  public.ns_save_progress(text,jsonb), public.ns_load_progress(text), public.ns_link_create(text), public.ns_link_claim(text,text)
  to anon, authenticated;

-- ===== owner tools: run from the Supabase SQL editor only (see supabase/README.md) =====
create or replace function ns.hide_name(p_name text) returns text language sql security definer set search_path = '' as $$
  update ns.profiles set hidden = true where lower(name) = lower(p_name) returning 'hidden: ' || name $$;
create or replace function ns.unhide_name(p_name text) returns text language sql security definer set search_path = '' as $$
  update ns.profiles set hidden = false where lower(name) = lower(p_name) returning 'visible: ' || name $$;
create or replace function ns.remove_scores(p_name text) returns text language sql security definer set search_path = '' as $$
  with x as (delete from ns.scores where profile_id = (select id from ns.profiles where lower(name) = lower(p_name)) returning 1)
  select 'removed ' || count(*) || ' scores' from x $$;
revoke all on function ns.hide_name(text), ns.unhide_name(text), ns.remove_scores(text) from public, anon, authenticated;

-- name filter (whole words only, so ordinary names like Hancock or Essex still work)
insert into ns.blocked_words(word) values
('fuck'),('shit'),('bitch'),('cunt'),('asshole'),('pussy'),('penis'),('vagina'),('porn'),('nigger'),('nigga'),('faggot'),('retard'),
('whore'),('slut'),('rape'),('nazi'),('hitler'),('kkk'),('chink'),('kike'),('wetback'),('tranny'),('dyke'),('bastard'),('motherf'),
('jizz'),('dildo'),('admin'),('moderator'),('official'),('nfl')
on conflict do nothing;
