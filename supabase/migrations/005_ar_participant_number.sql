-- 整理番号。匿名の author_id とは別に、配った番号で投稿者をたどる。
alter table public.ar_annotations
  add column if not exists participant_number text;

create index if not exists ar_annotations_participant_idx
  on public.ar_annotations (participant_number);
