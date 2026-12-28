begin;

create table if not exists public.weather_reflections (
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null,
  mood_id integer not null check (mood_id > 0),
  mood text not null,
  question text not null,
  answer text not null check (char_length(btrim(answer)) between 1 and 2000),
  updated_at timestamptz not null default now(),
  primary key (user_id, entry_date, mood_id)
);

alter table public.weather_reflections enable row level security;
revoke all on public.weather_reflections from public, anon, authenticated;
grant select, insert, update on public.weather_reflections to authenticated;

drop policy if exists weather_reflections_owner on public.weather_reflections;
create policy weather_reflections_owner on public.weather_reflections
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

commit;
