alter table public.star_message_collection
  add column if not exists reflection_question text,
  add column if not exists reflection_answer text;
