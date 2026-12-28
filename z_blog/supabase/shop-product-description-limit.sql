begin;

alter table public.physical_products
  drop constraint if exists physical_products_description_zh_check,
  drop constraint if exists physical_products_description_en_check,
  add constraint physical_products_description_zh_check check (char_length(description_zh) <= 10000),
  add constraint physical_products_description_en_check check (char_length(description_en) <= 10000);

alter table public.digital_products
  drop constraint if exists physical_products_description_zh_check,
  drop constraint if exists physical_products_description_en_check,
  drop constraint if exists digital_products_description_zh_check,
  drop constraint if exists digital_products_description_en_check,
  add constraint digital_products_description_zh_check check (char_length(description_zh) <= 10000),
  add constraint digital_products_description_en_check check (char_length(description_en) <= 10000);

commit;
