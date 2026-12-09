# PR 5 — secure Questbook backend
- `npm ci`, `npm test`, `npm run build`.
- For local PostgreSQL proof: `node scripts/pr5-local-schema.mjs`.
- Before RLS: `PR5_STAGE=before npm test -- --run tests/actions-campaigns.test.ts` (intentionally fails).
- Cloud: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY privately; link the correct Supabase project then apply migrations. Never use service-role credentials in the app.
- Existing PR4 mock profiles are deliberately unclaimed. Actual signed-in users obtain their own profiles; only explicit trusted membership grants access to campaigns.
- Realtime publication added for sessions. The test proves SQL publication and RLS, not delivery of websocket notifications.
- No Supabase or Vercel account was connected during this run: actual authentication and two-browser Realtime delivery remain unverified.
- Logs in docs/evidence are actual local command output (including initial failed runs).
