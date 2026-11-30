begin;

create table if not exists public.email_tarot_prices (
  id boolean primary key default true check (id),
  price_1_cents integer not null check (price_1_cents between 1 and 100000000),
  price_3_cents integer not null check (price_3_cents between 1 and 100000000),
  price_6_cents integer not null check (price_6_cents between 1 and 100000000)
);

insert into public.email_tarot_prices (id, price_1_cents, price_3_cents, price_6_cents)
values (true, 4500, 9000, 18000) on conflict (id) do nothing;

alter table public.email_tarot_prices enable row level security;
revoke all on public.email_tarot_prices from anon, authenticated;
grant select on public.email_tarot_prices to anon, authenticated;
grant select, insert, update on public.email_tarot_prices to service_role;
drop policy if exists "Read email tarot prices" on public.email_tarot_prices;
create policy "Read email tarot prices" on public.email_tarot_prices
  for select to anon, authenticated using (true);

commit;
