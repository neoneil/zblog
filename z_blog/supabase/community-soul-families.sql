begin;

alter table public.community_profiles
  add column if not exists soul_family text
    check (soul_family in (
      'CREATOR', 'SAGE', 'EXPLORER', 'GUARDIAN', 'HEALER', 'WARRIOR',
      'ALCHEMIST', 'ARCHITECT', 'MESSENGER', 'VISIONARY', 'MENTOR', 'HERMIT'
    ));

grant insert (soul_family), update (soul_family)
  on public.community_profiles to authenticated;

create index if not exists community_soul_family_idx
  on public.community_profiles (soul_family, created_at desc)
  where is_public and soul_family is not null;

commit;
