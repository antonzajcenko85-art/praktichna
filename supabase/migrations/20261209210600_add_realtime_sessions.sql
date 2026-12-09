-- Supabase creates the publication; SELECT policies determine which users receive changes.
alter publication supabase_realtime add table public.sessions;
