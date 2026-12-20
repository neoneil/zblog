begin;

create table if not exists public.blog_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references public.posts(id) on delete cascade,
  tarot_article_id uuid references public.tarot_column_articles(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_label text generated always as (left(user_id::text, 8)) stored,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  check (num_nonnulls(post_id, tarot_article_id) = 1)
);

create index if not exists blog_comments_post_date
  on public.blog_comments (post_id, created_at desc, id desc);
create index if not exists blog_comments_tarot_date
  on public.blog_comments (tarot_article_id, created_at desc, id desc);
create index if not exists blog_comments_user
  on public.blog_comments (user_id);

alter table public.blog_comments enable row level security;
revoke all on public.blog_comments from public, anon, authenticated;
grant select (id, post_id, tarot_article_id, author_label, body, created_at)
  on public.blog_comments to anon, authenticated;
grant insert (post_id, tarot_article_id, body)
  on public.blog_comments to authenticated;

drop policy if exists blog_comments_read on public.blog_comments;
create policy blog_comments_read on public.blog_comments
  for select to anon, authenticated
  using (
    exists (select 1 from public.posts p where p.id = post_id and p.status = 'published')
    or exists (select 1 from public.tarot_column_articles a where a.id = tarot_article_id and a.status = 'published')
  );

drop policy if exists blog_comments_publish on public.blog_comments;
create policy blog_comments_publish on public.blog_comments
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (
      exists (select 1 from public.posts p where p.id = post_id and p.status = 'published')
      or exists (select 1 from public.tarot_column_articles a where a.id = tarot_article_id and a.status = 'published')
    )
  );

commit;
