-- Опис кампанії: наявні записи збережено, нове поле має NULL.
alter table public.campaigns add column description text;
