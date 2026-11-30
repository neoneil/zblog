begin;

create table if not exists public.tarot_reading_prices (
  id boolean primary key default true check (id),
  price_30_cents integer not null check (price_30_cents between 1 and 100000000),
  price_45_cents integer not null check (price_45_cents between 1 and 100000000),
  price_60_cents integer not null check (price_60_cents between 1 and 100000000),
  price_90_cents integer not null check (price_90_cents between 1 and 100000000)
);

insert into public.tarot_reading_prices
  (id, price_30_cents, price_45_cents, price_60_cents, price_90_cents)
values (true, 9000, 13500, 18000, 22000)
on conflict (id) do nothing;

alter table public.tarot_reading_prices enable row level security;
revoke all on public.tarot_reading_prices from anon, authenticated;
grant select on public.tarot_reading_prices to anon, authenticated;
grant select, insert, update on public.tarot_reading_prices to service_role;

drop policy if exists "Read live tarot prices" on public.tarot_reading_prices;
create policy "Read live tarot prices" on public.tarot_reading_prices
  for select to anon, authenticated using (true);

commit;
