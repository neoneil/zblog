create table if not exists public.hierophant_reminders (
  user_id uuid primary key references auth.users(id) on delete cascade,
  token uuid not null unique default gen_random_uuid(),
  enabled boolean not null default false,
  language text not null check (language in ('zh', 'en')),
  next_send_at timestamptz not null default now() + interval '7 days'
);
alter table public.hierophant_reminders enable row level security;
revoke all on public.hierophant_reminders from anon, authenticated;
grant select, insert, update on public.hierophant_reminders to service_role;
create index if not exists hierophant_reminders_due
  on public.hierophant_reminders (next_send_at, user_id) where enabled;
