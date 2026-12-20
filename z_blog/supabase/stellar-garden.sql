begin;

create table if not exists public.stellar_gardens (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  published_at timestamptz
);

create table if not exists public.stellar_apples (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.stellar_gardens(user_id) on delete cascade,
  roll_id uuid references public.astrology_dice_rolls(id) on delete set null,
  question text not null,
  planet smallint not null check (planet between 1 and 12),
  sign smallint not null check (sign between 1 and 12),
  house smallint not null check (house between 1 and 12),
  language text not null check (language in ('zh','en')),
  report jsonb not null,
  journal jsonb not null default '[]' check (jsonb_typeof(journal) = 'array' and jsonb_array_length(journal) <= 7),
  stage integer generated always as (jsonb_array_length(journal)) stored,
  created_at timestamptz not null default now(),
  published_at timestamptz,
  saved_at timestamptz,
  unique (roll_id)
);

create index if not exists stellar_apples_owner on public.stellar_apples(user_id, created_at desc);
create index if not exists stellar_apples_public on public.stellar_apples(published_at desc) where published_at is not null;
create index if not exists stellar_gardens_public on public.stellar_gardens(published_at desc) where published_at is not null;

alter table public.stellar_gardens enable row level security;
alter table public.stellar_apples enable row level security;
revoke all on public.stellar_gardens, public.stellar_apples from public, anon, authenticated;
grant select, insert, update on public.stellar_gardens, public.stellar_apples to service_role;

create or replace function public.plant_stellar_seed(p_user uuid, p_roll uuid)
returns uuid language plpgsql set search_path = '' as $$
declare
  seed public.astrology_dice_rolls%rowtype;
  apple_id uuid;
  marker constant text := 'stellar-garden-v1' || chr(10);
begin
  select * into seed from public.astrology_dice_rolls
    where id = p_roll and user_id = p_user and state = 'ready' for update;
  if not found or seed.question is null or left(seed.report, length(marker)) is distinct from marker then
    return null;
  end if;

  insert into public.stellar_gardens (user_id) values (p_user) on conflict do nothing;
  insert into public.stellar_apples (user_id, roll_id, question, planet, sign, house, language, report)
    values (
      p_user, p_roll, seed.question, seed.planet, seed.sign, seed.house,
      seed.language, substring(seed.report from length(marker) + 1)::jsonb
    )
    on conflict (roll_id) do nothing
    returning id into apple_id;

  if apple_id is null then
    select id into apple_id from public.stellar_apples where roll_id = p_roll and user_id = p_user;
  end if;
  return apple_id;
end;
$$;
revoke all on function public.plant_stellar_seed(uuid, uuid) from public, anon, authenticated;
grant execute on function public.plant_stellar_seed(uuid, uuid) to service_role;

create or replace function public.detach_deleted_stellar_roll()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.state = 'deleted' and old.state <> 'deleted' then
    update public.stellar_apples set roll_id = null where roll_id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists detach_deleted_stellar_roll on public.astrology_dice_rolls;
create trigger detach_deleted_stellar_roll
after update of state on public.astrology_dice_rolls
for each row execute function public.detach_deleted_stellar_roll();
revoke all on function public.detach_deleted_stellar_roll() from public, anon, authenticated;

create or replace view public.stellar_garden_feed as
select g.user_id as entry_id, 'garden'::text as kind, g.published_at,
  coalesce(jsonb_agg(jsonb_build_object(
    'id', a.id, 'planet', a.planet, 'sign', a.sign, 'house', a.house, 'stage', a.stage
  ) order by a.created_at desc) filter (where a.id is not null), '[]'::jsonb) as apples
from public.stellar_gardens g
left join public.stellar_apples a on a.user_id = g.user_id
where g.published_at is not null
group by g.user_id, g.published_at
union all
select a.id, 'apple'::text, a.published_at, jsonb_build_array(jsonb_build_object(
  'id', a.id, 'planet', a.planet, 'sign', a.sign, 'house', a.house, 'stage', a.stage
))
from public.stellar_apples a
where a.published_at is not null;

revoke all on public.stellar_garden_feed from public, anon, authenticated;
grant select on public.stellar_garden_feed to service_role;

commit;
