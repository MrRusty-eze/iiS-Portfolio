-- © 2026 Internal Ink Softworks. All rights reserved.
-- Element Defense roster. Run in Supabase > SQL Editor.
create table if not exists public.ec_players (
  id uuid primary key,
  name text not null check (char_length(name) between 2 and 16),
  country text not null check (country ~ '^[A-Z]{2}$'),
  region text not null check (char_length(region) between 1 and 30),
  element int not null check (element between 1 and 118),
  updated_at timestamptz not null default now()
);
-- No policies: visitors can only use the three functions below.
alter table public.ec_players enable row level security;

create or replace function public.ec_post(p_id uuid, p_name text, p_country text, p_region text, p_element int)
returns void language sql security definer set search_path = public as $$
  insert into public.ec_players (id, name, country, region, element)
  values (p_id, trim(p_name), p_country, initcap(trim(p_region)), p_element)
  on conflict (id) do update set name = excluded.name, country = excluded.country,
    region = excluded.region, element = greatest(ec_players.element, excluded.element), updated_at = now();
$$;
create or replace function public.ec_country_mvps()
returns table(country text, name text, element int) language sql security definer set search_path = public as $$
  select distinct on (country) country, name, element from public.ec_players order by country, element desc, updated_at;
$$;
create or replace function public.ec_state_mvps(p_country text)
returns table(region text, name text, element int) language sql security definer set search_path = public as $$
  select distinct on (region) region, name, element from public.ec_players where country = p_country order by region, element desc, updated_at;
$$;
grant execute on function public.ec_post, public.ec_country_mvps, public.ec_state_mvps to anon;
