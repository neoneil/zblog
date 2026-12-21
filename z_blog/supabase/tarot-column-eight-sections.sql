begin;

alter table public.tarot_column_articles
  drop constraint if exists tarot_column_articles_sections_check,
  add constraint tarot_column_articles_sections_check
    check (
      case
        when jsonb_typeof(sections) = 'array'
          then jsonb_array_length(sections) <= 8
        else false
      end
    );

commit;
