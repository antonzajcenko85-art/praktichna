import { PGlite } from "@electric-sql/pglite";
import { readdirSync,readFileSync,writeFileSync } from "node:fs";
const db=new PGlite();
await db.exec("create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$; grant usage on schema auth to authenticated,anon; grant execute on function auth.uid() to authenticated,anon; create publication supabase_realtime;");
for (const f of readdirSync("supabase/migrations").sort()) await db.exec(readFileSync("supabase/migrations/"+f,"utf8"));
const tables=(await db.query("select relname as name,relrowsecurity as rls,has_table_privilege('anon',oid,'SELECT') as anon_select from pg_class where relnamespace='public'::regnamespace and relkind='r' order by relname")).rows;
const policies=(await db.query("select tablename,policyname,roles,cmd,qual,with_check from pg_policies where schemaname='public' order by tablename,policyname")).rows;
const functions=(await db.query("select proname,proconfig,has_function_privilege('anon',oid,'EXECUTE') as anon_execute from pg_proc where pronamespace='public'::regnamespace and prosecdef order by proname")).rows;
const anon=[];
await db.exec("set role anon");
for(const t of tables){try{await db.query('select * from "'+t.name+'"');anon.push({table:t.name,result:"UNEXPECTED ALLOW"})}catch(e){anon.push({table:t.name,result:e.message})}}
await db.exec("reset role");
const data={tables,policies,functions,anon};
console.log(JSON.stringify(data,null,2));
writeFileSync("docs/evidence/pr7-policy.json",JSON.stringify(data,null,2));
if(tables.some(t=>!t.rls||t.anon_select)||policies.some(p=>p.policyname.includes("temp")||p.qual==="true"||p.with_check==="true"||p.roles.includes("public")||p.roles.includes("anon"))||functions.some(f=>f.anon_execute)||anon.some(x=>!x.result.includes("permission denied")))process.exitCode=1;
await db.close();
