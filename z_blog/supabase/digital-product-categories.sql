alter table public.digital_products
  add column if not exists category text
  constraint digital_products_category_check
  check (category in ('courses', 'readings', 'digital-originals', 'special'));
