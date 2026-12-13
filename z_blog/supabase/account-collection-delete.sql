begin;

create table if not exists public.star_message_hidden_draws (
  user_id uuid not null references auth.users(id) on delete cascade,
  draw_id uuid not null,
  primary key (user_id, draw_id)
);

alter table public.star_message_hidden_draws enable row level security;
revoke all on public.star_message_hidden_draws from anon, authenticated;
grant select on public.star_message_hidden_draws to authenticated;

drop policy if exists "Read own hidden draws" on public.star_message_hidden_draws;
create policy "Read own hidden draws" on public.star_message_hidden_draws
  for select to authenticated using ((select auth.uid()) = user_id);

create or replace function public.hide_my_star_messages(draw_ids uuid[])
returns table (draw_id uuid)
language sql
security definer
set search_path = ''
as $$
  insert into public.star_message_hidden_draws as hidden (user_id, draw_id)
  select distinct (select auth.uid()), requested.id
  from unnest(draw_ids) as requested(id)
  where (select auth.uid()) is not null
    and (
      exists (select 1 from public.star_message_daily_draws as daily
        where daily.user_id = (select auth.uid()) and daily.draw_id = requested.id)
      or exists (select 1 from public.star_message_collection as saved
        where saved.user_id = (select auth.uid()) and saved.draw_id = requested.id)
    )
  on conflict on constraint star_message_hidden_draws_pkey
  do update set draw_id = excluded.draw_id
  returning hidden.draw_id;
$$;

revoke all on function public.hide_my_star_messages(uuid[]) from public, anon, authenticated;
grant execute on function public.hide_my_star_messages(uuid[]) to authenticated;

commit;
