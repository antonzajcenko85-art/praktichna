# Questbook — менеджер D&D-кампаній
## 1. Ідея
Кампанії, персонажі, сесії, генерація нотаток, скарги й модерація. Версія 0.7.0.
## 2. Стек
Node.js 24, Next.js 16.5.1, React 19.2, TypeScript 5.9, Supabase/PostgreSQL, Vitest 5.1.2, ESLint 9.
## 3. Облікові записи
Для хмарної роботи потрібні GitHub, Supabase, Vercel та, за бажанням, Gemini або Groq. Ключі не передаються у Git.
## 4. Codespaces / локально
Клонуйте репозиторій, відкрийте термінал, виконайте npm ci. Для Codespaces використайте Node.js 24 і forwarded port 3000.
## 5. Змінні середовища
Скопіюйте .env.example у .env.local. NEXT_PUBLIC_SUPABASE_URL і NEXT_PUBLIC_SUPABASE_ANON_KEY — публічні параметри проєкту Supabase (RLS обов’язковий). GEMINI_API_KEY / GROQ_API_KEY — серверні ключі, AI_PROVIDER — gemini/groq; GEMINI_MODEL / GROQ_MODEL — модель; AI_USER_LIMIT_PER_HOUR і AI_APP_LIMIT_PER_DAY — ліміти. Не використовуйте service_role у клієнті.
## 6. База
Створіть окремий Supabase-проєкт. Виконайте npx supabase login, npx supabase link --project-ref YOUR_REF та npx supabase db push. Перевірте RLS та publication supabase_realtime. У локальних тестах PostgreSQL виконується через PGlite, реальні хмарні дані не потрібні.
## 7. Тестові облікові записи
Створіть два окремі тестові акаунти A і B через реєстрацію. A створює кампанію й додає B; B не може змінити чужі дані, але може подати скаргу у своїй кампанії. A розглядає скаргу. Паролі не публікуються.
## 8. Перевірка
npm run lint; npm test; npm run build; node scripts/pr7-security.mjs; bash scripts/check-secrets.sh. Очікування: 36 тестів, зелена збірка, 8 таблиць із RLS, заборона anon. AI у тестах підмінено.
## 9. Запуск
npm run dev. Відкрийте http://localhost:3000. Без налаштувань Supabase доступний лише стан гостя; функції з даними потребують налаштованої БД.
## 10. Vercel
Імпортуйте репозиторій, framework Next.js; внесіть змінні з п. 5 у Project Settings → Environment Variables. Deploy. Перевірте production URL, вхід, двох користувачів, модерацію та Realtime. Хмарний deployment цієї версії не підтверджено.
## 11. CI і безпека
У GitHub є .github/workflows/ci.yml (lint/test/secrets) та codeql.yml. Для GitHub увімкніть CodeQL, secret scanning, push protection і ruleset main (PR, required checks lint/test/secrets, заборона force push). Перевірте навмисно червоний PR, не зливайте його. PR #1: lint/test/secrets і CodeQL успішні, злито в main. PR #2: test failure, залишено відкритим. Ruleset, Secret scanning і Vercel не підтверджено.
## 12. Докази
docs/evidence/pr7-* — фактичні результати локальних перевірок. docs/pr7-security.md — висновки, обмеження та залишкові ризики.
