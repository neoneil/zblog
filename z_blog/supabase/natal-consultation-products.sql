begin;

alter table public.digital_products add column if not exists birth_form boolean not null default false;

-- The first digital product migration deliberately excluded the original consultation.
do $$
declare previous_check text;
begin
  select conname into previous_check
  from pg_constraint
  where conrelid = 'public.digital_products'::regclass and contype = 'c'
    and pg_get_constraintdef(oid) like '%astrological-forecasting-with-transits%'
    and pg_get_constraintdef(oid) not like '%natal-chart-interpretation-masterclass%';
  if previous_check is not null then
    execute format('alter table public.digital_products drop constraint %I', previous_check);
  end if;
end $$;

alter table public.digital_products drop constraint if exists digital_products_allowed_slug;
alter table public.digital_products add constraint digital_products_allowed_slug check (
  slug in ('astrological-forecasting-with-transits', 'tarot-course', 'tarot-reading',
    'personal-tarot-reading-by-email', 'lectures-and-mystic-salons', 'natal-chart-interpretation-masterclass')
  or slug ~ '^digital-[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
);

insert into public.digital_products
  (slug, title_zh, title_en, subtitle_zh, subtitle_en, price_stars, image, birth_form)
values (
  'natal-chart-interpretation-masterclass',
  '星盘在线语音咨询', 'LIVE CHART CONSULTATION',
  '与专业占星师一对一在线实时咨询，深入解读个人星盘，探索星象奥秘，开启更深层的自我认知之旅。',
  'Explore Your Birth Chart Through Live, One-on-One Online Consultations with Professional Astrologers — Discover Cosmic Insights and Gain Deeper Self-Understanding.',
  18900, '/api/site-images/e3251a791c0197d2d174d5a4', true
)
on conflict (slug) do update set birth_form = true
where not digital_products.birth_form;

insert into public.digital_products
  (slug, title_zh, title_en, subtitle_zh, subtitle_en, description_zh, description_en, price_stars, image, birth_form)
select 'digital-00000000-0000-4000-8000-' || lpad(n::text, 12, '0'),
  n::text, n::text, p.subtitle_zh, p.subtitle_en, p.description_zh, p.description_en,
  p.price_stars, p.image, true
from public.digital_products p cross join generate_series(1, 6) as n
where p.slug = 'natal-chart-interpretation-masterclass'
on conflict (slug) do nothing;

commit;
