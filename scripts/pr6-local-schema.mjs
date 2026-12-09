import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
const p=new PGlite();await p.exec("create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;");
for(const f of fs.readdirSync("supabase/migrations").sort()){if(f.includes("realtime"))await p.exec("create publication supabase_realtime");await p.exec(fs.readFileSync("supabase/migrations/"+f,"utf8"));console.log("Applied "+f)}
const rows=(await p.query("select tablename,policyname,cmd from pg_policies where tablename in ('ai_calls','ai_cache') order by tablename,policyname")).rows;for(const r of rows)console.log(r.tablename+" | "+r.policyname+" | "+r.cmd);console.log("Policies:",rows.length);
console.log((await p.query("select relname,relrowsecurity from pg_class where relname in ('ai_calls','ai_cache') order by relname")).rows);await p.close()
