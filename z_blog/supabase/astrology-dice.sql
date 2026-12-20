begin;

create table if not exists public.astrology_dice_rolls (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question text,
  language text not null check (language in ('zh', 'en')),
  planet smallint not null check (planet between 1 and 12),
  sign smallint not null check (sign between 1 and 12),
  house smallint not null check (house between 1 and 12),
  state text not null default 'rolled' check (state in ('rolled', 'generating', 'ready', 'deleted')),
  report text,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  attempt uuid,
  started_at timestamptz,
  rule_version text not null default '1.0.0',
  base_house smallint check (base_house between 1 and 12),
  target_house smallint check (target_house between 1 and 12),
  check (char_length(question) between 1 and 500),
  check ((base_house is null) = (target_house is null))
);
create index if not exists astrology_dice_rolls_by_user
  on public.astrology_dice_rolls (user_id, completed_at desc);
create unique index if not exists astrology_dice_rolls_one_active
  on public.astrology_dice_rolls (user_id) where state in ('rolled', 'generating');

alter table public.astrology_dice_rolls enable row level security;
revoke all on public.astrology_dice_rolls from anon, authenticated;
grant select, insert, update, delete on public.astrology_dice_rolls to service_role;

create or replace function public.astrology_dice_step(
  p_user uuid, p_operation text, p_id uuid default null, p_attempt uuid default null,
  p_question text default null, p_language text default 'zh',
  p_planet smallint default null, p_sign smallint default null, p_house smallint default null,
  p_report text default null, p_base smallint default null, p_target smallint default null
) returns jsonb language plpgsql set search_path = '' as $$
declare
  row_data public.astrology_dice_rolls%rowtype;
  day_start timestamptz;
  used integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user::text, 482020));
  day_start := date_trunc('day', now() at time zone 'Australia/Sydney') at time zone 'Australia/Sydney';

  update public.astrology_dice_rolls set state = 'rolled', attempt = null, started_at = null
    where user_id = p_user and state = 'generating' and started_at < now() - interval '2 minutes';
  select count(*) into used from public.astrology_dice_rolls
    where user_id = p_user and completed_at >= day_start;

  if p_operation = 'roll' then
    if exists (select 1 from public.astrology_dice_rolls where user_id = p_user and state = 'generating') then
      return jsonb_build_object('status', 'busy');
    end if;
    delete from public.astrology_dice_rolls where user_id = p_user and state = 'rolled';
    insert into public.astrology_dice_rolls (user_id, question, language, planet, sign, house)
      values (p_user, p_question, p_language, p_planet, p_sign, p_house)
      returning * into row_data;
  elsif p_operation = 'resume' then
    select * into row_data from public.astrology_dice_rolls
      where user_id = p_user and state in ('rolled', 'generating');
    if not found then return jsonb_build_object('status', 'empty', 'remaining', greatest(0, 3-used)); end if;
  else
    select * into row_data from public.astrology_dice_rolls
      where user_id = p_user and id = p_id;
    if not found or row_data.state = 'deleted' then return jsonb_build_object('status', 'missing'); end if;

    if p_operation = 'delete' and row_data.state = 'ready' then
      update public.astrology_dice_rolls set state = 'deleted', question = null, report = null,
        attempt = null, started_at = null where id = p_id;
      return jsonb_build_object('status', 'ok');
    elsif p_operation = 'reserve' and row_data.state = 'ready' then
      null;
    elsif p_operation = 'reserve' and row_data.state = 'generating' then
      return jsonb_build_object('status', 'busy');
    elsif p_operation = 'reserve' and row_data.state = 'rolled' then
      if used >= 3 then return jsonb_build_object('status', 'limit', 'remaining', 0); end if;
      update public.astrology_dice_rolls set state = 'generating', attempt = p_attempt, started_at = now(),
        base_house = p_base, target_house = p_target
        where id = p_id returning * into row_data;
    elsif p_operation in ('finish','fail') and row_data.state = 'generating' and row_data.attempt = p_attempt then
      if p_operation = 'finish' and used < 3 and length(btrim(p_report)) > 0 then
        update public.astrology_dice_rolls set state = 'ready', report = p_report, completed_at = now(),
          attempt = null, started_at = null where id = p_id returning * into row_data;
        used := used + 1;
      else
        update public.astrology_dice_rolls set state = 'rolled', attempt = null, started_at = null
          where id = p_id returning * into row_data;
        if p_operation = 'finish' then return jsonb_build_object('status', 'limit', 'remaining', 0); end if;
      end if;
    else
      return jsonb_build_object('status', 'missing');
    end if;
  end if;

  return jsonb_build_object('status', 'ok', 'row', to_jsonb(row_data) - 'user_id' - 'attempt',
    'remaining', greatest(0, 3-used));
end;
$$;

revoke all on function public.astrology_dice_step(uuid,text,uuid,uuid,text,text,smallint,smallint,smallint,text,smallint,smallint)
  from public, anon, authenticated;
grant execute on function public.astrology_dice_step(uuid,text,uuid,uuid,text,text,smallint,smallint,smallint,text,smallint,smallint)
  to service_role;

commit;
