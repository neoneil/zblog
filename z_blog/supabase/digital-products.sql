begin;

create table if not exists public.digital_products (
  like public.physical_products including defaults including constraints including indexes,
  check (slug in ('astrological-forecasting-with-transits', 'tarot-course', 'tarot-reading',
    'personal-tarot-reading-by-email', 'lectures-and-mystic-salons')
    or slug ~ '^digital-[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$')
);

alter table public.digital_products
  add column if not exists description_zh text not null default '' check (char_length(description_zh) <= 5000),
  add column if not exists description_en text not null default '' check (char_length(description_en) <= 5000);

alter table public.digital_products enable row level security;
revoke all on public.digital_products from anon, authenticated;
grant select on public.digital_products to anon, authenticated;
grant select, insert, update on public.digital_products to service_role;

drop policy if exists "Read published digital products" on public.digital_products;
create policy "Read published digital products" on public.digital_products
  for select to anon, authenticated using (not archived);

insert into public.digital_products
  (slug, title_zh, title_en, subtitle_zh, subtitle_en, price_stars, image)
values
  ('astrological-forecasting-with-transits', '占星研习', 'ASTROLOGY COURSES', '与专业占星师一对一在线实时授课，按照自己的节奏探索占星奥秘，开启星象智慧之旅。', 'Explore Astrology Through Live, One-on-One Online Lessons with Professional Astrologers — Learn at Your Own Pace and Unlock Cosmic Wisdom.', 29900, '/api/site-images/6f23808038c1bf4408992d5c'),
  ('tarot-course', '塔罗研习', 'TAROT COURSES', '与专业塔罗师一对一在线实时授课，按照自己的节奏探索塔罗奥秘，开启塔罗智慧之旅。', 'Explore Tarot Through Live, One-on-One Online Lessons with Professional Tarot Readers — Learn at Your Own Pace and Unlock Tarot Wisdom.', 24900, '/api/site-images/f279989f1bcd4a56932acfcf'),
  ('tarot-reading', '塔罗在线语音咨询', 'LIVE TAROT CONSULTATION', '与专业塔罗师一对一在线实时咨询，探索塔罗智慧，获得清晰洞察与全新视角，为人生旅程寻找指引。', 'Explore Tarot Through Live, One-on-One Online Consultations with Professional Tarot Readers — Gain Clarity, Discover New Perspectives, and Find Guidance for Your Journey.', 14378, '/api/site-images/f718b79d620257ca41f94c4f'),
  ('personal-tarot-reading-by-email', '塔罗师私人占卜 · 专属邮件解读', 'PERSONAL TAROT READING BY EMAIL', '无需预约，无需通话。只需写下心中的疑问，让塔罗为你带来新的视角。', 'No appointments. No video calls. Just your questions and a personal tarot reading delivered to your inbox.', 4500, '/api/site-images/797693fbb360bba9d32076d0'),
  ('lectures-and-mystic-salons', '主题讲座 · 私享沙龙', 'STELLARNESTS LECTURES & MYSTIC SALONS', '不止于聆听，更是一场关于星辰、命运与自我探索的相遇。每月不同主题，线上线下共同探索。', 'Online and in-person gatherings exploring tarot, astrology, mythology and self-discovery. New themes and experiences every month.', 7800, '/api/site-images/736ae72af248e489f2f5960b')
on conflict (slug) do nothing;

commit;
