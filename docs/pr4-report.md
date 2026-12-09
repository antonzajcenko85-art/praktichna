# ПР 4 — Модель даних Questbook

- 5 таблиць, 5 політик RLS, 2 міграції, 9 успішних тестів.
- [Схема](schema.md), [перший прогін](pr4-tests-red.txt), [зелений прогін](pr4-tests-green.txt), [повторне застосування](pr4-tests-reset.txt), [міграції](pr4-migrations.txt), [результати SQL](pr4-evidence.json), [ілюстрації](pr4-screenshots).
- Локальні прогони виконано в PostgreSQL (PGlite), а не в хмарній Supabase. Три ряди збережено після ALTER TABLE; description = NULL. Клієнт Supabase налаштовано на змінні середовища, але хмарні операції не перевірені.
- Відтворення: `npm ci`, `npm test`, `node scripts/pr4-verify.mjs`, `PR4_SECOND_MIGRATION=1 npm test`, `npm run build`. Тимчасові RLS лише для навчальної ізольованої бази; перед публічним використанням потрібні обмежувальні політики.
