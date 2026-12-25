-- © 2026 Internal Ink Softworks. All rights reserved.
-- Soul Animal Quiz: anonymous result counts.
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run.

create table if not exists public.quiz_results (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  quiz text not null default 'soul-animal',
  stage text not null check (stage in ('group','animal')),
  group_name text not null check (char_length(group_name) <= 40),
  animal text check (animal is null or char_length(animal) <= 60)
);

alter table public.quiz_results enable row level security;

-- Visitors may add a result row. They can never read the raw rows.
drop policy if exists "anyone can add a result" on public.quiz_results;
create policy "anyone can add a result" on public.quiz_results
  for insert to anon with check (quiz = 'soul-animal');

-- Visitors may only read the totals.
create or replace function public.get_quiz_counts()
returns table(stage text, group_name text, animal text, n bigint)
language sql security definer set search_path = public as $$
  select r.stage, r.group_name, r.animal, count(*)
  from public.quiz_results r
  where r.quiz = 'soul-animal'
  group by 1, 2, 3;
$$;

revoke all on function public.get_quiz_counts() from public;
grant execute on function public.get_quiz_counts() to anon;
