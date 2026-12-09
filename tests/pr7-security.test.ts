import {beforeAll,afterAll,describe,it,expect} from "vitest";
import {PGlite} from "@electric-sql/pglite";
import {readFileSync} from "node:fs";
import {type Actor} from "../lib/server/endpoints";
import type {Gateway,Row} from "../lib/data/db/gateway";
const pg=new PGlite();
const uA="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",uB="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const a:Actor={userId:uA,profileId:"11111111-1111-4111-8111-111111111111"},b:Actor={userId:uB,profileId:"22222222-2222-4222-8222-222222222222"};
const migration=(n:string)=>readFileSync("supabase/migrations/"+n,"utf8");

const id=(s:string)=>{if(!/^[a-z_]+$/.test(s))throw Error("Invalid identifier");return '"'+s+'"'};
async function query(sql:string,values:unknown[]=[]):Promise<Row[]>{return (await pg.query<Row>(sql,values)).rows}
const db:Gateway={
 async select(t,w={}){const e=Object.entries(w);return query("select * from "+id(t)+(e.length?" where "+e.map(([k],i)=>id(k)+"=$"+(i+1)).join(" and "):""),e.map(([,v])=>v))},
 async insert(t,w){const e=Object.entries(w);return (await query("insert into "+id(t)+" ("+e.map(([k])=>id(k)).join(",")+") values ("+e.map((_,i)=>"$"+(i+1)).join(",")+") returning *",e.map(([,v])=>v)))[0]},
 async update(t,r,w){const e=Object.entries(w);return (await query("update "+id(t)+" set "+e.map(([k],i)=>id(k)+"=$"+(i+1)).join(",")+" where id=$"+(e.length+1)+" returning *",[...e.map(([,v])=>v),r]))[0]??null},
 async remove(t,r){await query("delete from "+id(t)+" where id=$1",[r])}
};
async function as(user:Actor|null){await pg.exec("reset role");await query("select set_config('request.jwt.claim.sub',$1,false)",[user?.userId??""]);await pg.exec("set role "+(user?"authenticated":"anon"))}

import {reportSession,resolveReport} from "../lib/server/moderation";
import {safeReturnPath} from "../lib/validation/redirect";
import {readdirSync} from "node:fs";
let campaignId:string,sessionId:string,reportId:string;
beforeAll(async()=>{
 await pg.exec("create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$; grant usage on schema auth to authenticated,anon; grant execute on function auth.uid() to authenticated,anon; create publication supabase_realtime;");
 for(const f of readdirSync("supabase/migrations").sort())await pg.exec(migration(f));
 await query("insert into auth.users values ($1),($2)",[uA,uB]);await query("insert into profiles(id,full_name,user_id) values ($1,'Account A',$2),($3,'Account B',$4)",[a.profileId,uA,b.profileId,uB]);await as(a);
 campaignId=(await db.insert("campaigns",{name:"Questbook",master_id:a.profileId})).id!;
 sessionId=(await db.insert("sessions",{campaign_id:campaignId,title:"Test",notes:"Notes"})).id!;
},30000);
afterAll(async()=>{await pg.close()});
describe("PR07: security regression",()=>{
 it("redirect accepts canonical route and rejects external or malformed URLs",()=>{expect(safeReturnPath("/campaigns/"+a.profileId+"/sessions")).toContain("/sessions");for(const s of ["//evil.test","https://evil.test","/\\evil.test","/\t/evil.test","/other","/%2f%2fevil.test",null])expect(safeReturnPath(s)).toBe("/")});
 it("visitor cannot read any public table",async()=>{await as(null);for(const t of ["profiles","campaigns","characters","sessions","campaign_members","ai_calls","ai_cache","session_reports"])await expect(db.select(t)).rejects.toThrow(/permission denied/i)});
 it("outsider cannot submit complaint",async()=>{await as(b);expect((await reportSession(db,b,campaignId,sessionId,"Issue")).status).toBe(404)});
 it("member reports session; only game master can resolve",async()=>{await as(a);await db.insert("campaign_members",{campaign_id:campaignId,profile_id:b.profileId});await as(b);const r=await reportSession(db,b,campaignId,sessionId,"Issue");expect(r.status).toBe(201);reportId=r.id!;expect((await resolveReport(db,b,campaignId,reportId)).status).toBe(403);expect(await db.update("session_reports",reportId,{status:"resolved"})).toBeNull();await as(a);expect((await resolveReport(db,a,campaignId,reportId)).status).toBe(200);await as(b);expect((await db.select("session_reports",{id:reportId}))[0].status).toBe("resolved")});
 it("report validation and guest denial",async()=>{expect((await reportSession(db,null,campaignId,sessionId,"Issue")).status).toBe(401);await as(b);expect((await reportSession(db,b,campaignId,sessionId,"")).status).toBe(400);await expect(db.update("session_reports",reportId,{reason:"Changed"})).rejects.toThrow(/permission denied/i)});
});
