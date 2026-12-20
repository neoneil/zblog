begin;

grant delete on public.blog_comments to authenticated;

drop policy if exists blog_comments_admin_delete on public.blog_comments;

create policy blog_comments_admin_delete
  on public.blog_comments
  for delete to authenticated
  using (
    exists (
      select 1
      from public.profiles as p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

commit;
