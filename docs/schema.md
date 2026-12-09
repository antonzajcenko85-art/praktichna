# Схема даних ПР 4 — Questbook (тема 02)

Екрани: / — кампанії (назва, майстер); /campaigns/[id]/characters — персонажі (ім'я, власник); /campaigns/[id]/sessions — сесії (назва, нотатки).
- profiles (id uuid PK, full_name text NOT NULL): майстер і власник персонажа.
- campaigns (id uuid PK, name text NOT NULL, master_id uuid FK profiles): кампанії.
- campaign_members (id uuid PK, campaign_id uuid FK campaigns, profile_id uuid FK profiles, UNIQUE(campaign_id, profile_id)): членство M:N.
- characters (id uuid PK, campaign_id uuid FK campaigns, name text NOT NULL, owner_id uuid FK profiles): персонажі.
- sessions (id uuid PK, campaign_id uuid FK campaigns, title text NOT NULL, notes text NOT NULL DEFAULT ''): історія.
Зв'язки: profiles 1:N campaigns (майстер), profiles 1:N characters (власник); campaigns 1:N characters, sessions; campaigns M:N profiles через campaign_members. id й FK — лише зв'язки.
Відкладене: опис кампанії (необов'язкове поле description text) окремою міграцією. Це локальний робочий план, оригінальний docs/feature-plan.md з ПР 2 відсутній.
