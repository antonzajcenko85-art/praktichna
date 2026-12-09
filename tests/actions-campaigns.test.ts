import {beforeAll,afterAll,describe,it,expect} from "vitest";
import {PGlite} from "@electric-sql/pglite";
import {readFileSync} from "node:fs";
import {createRecord,readCampaign,type Actor} from "../lib/server/endpoints";
import type {Gateway,Row} from "../lib/data/db/gateway";
const pg=new PGlite();
const uA="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",uB="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const a:Actor={userId:uA,profileId:"11111111-1111-4111-8111-111111111111"},b:Actor={userId:uB,profileId:"22222222-2222-4222-8222-222222222222"};
const migration=(n:string)=>readFileSync("supabase/migrations/"+n,"utf8");
const secure=process.env.PR5_STAGE!=="before";
const id=(s:string)=>{if(!/^[a-z_]+$/.test(s))throw Error("Invalid identifier");return '"'+s+'"'};
async function query(sql:string,values:unknown[]=[]):Promise<Row[]>{return (await pg.query<Row>(sql,values)).rows}
const db:Gateway={
 async select(t,w={}){const e=Object.entries(w);return query("select * from "+id(t)+(e.length?" where "+e.map(([k],i)=>id(k)+"=$"+(i+1)).join(" and "):""),e.map(([,v])=>v))},
 async insert(t,w){const e=Object.entries(w);return (await query("insert into "+id(t)+" ("+e.map(([k])=>id(k)).join(",")+") values ("+e.map((_,i)=>"$"+(i+1)).join(",")+") returning *",e.map(([,v])=>v)))[0]},
 async update(t,r,w){const e=Object.entries(w);return (await query("update "+id(t)+" set "+e.map(([k],i)=>id(k)+"=$"+(i+1)).join(",")+" where id=$"+(e.length+1)+" returning *",[...e.map(([,v])=>v),r]))[0]??null},
 async remove(t,r){await query("delete from "+id(t)+" where id=$1",[r])}
};
async function as(user:Actor|null){await pg.exec("reset role");await query("select set_config('request.jwt.claim.sub',$1,false)",[user?.userId??""]);await pg.exec("set role "+(user?"authenticated":"anon"))}
function form(name:string,notes=""){const f=new FormData();f.set("name",name);f.set("notes",notes);return f}
let campaignId:string;
beforeAll(async()=>{
 await pg.exec("create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$; grant usage on schema auth to authenticated,anon; grant execute on function auth.uid() to authenticated,anon;");
 await pg.exec(migration("20261209205200_create_schema.sql"));await pg.exec(migration("20261209205300_add_campaigns_description.sql"));
 await query("insert into auth.users values ($1),($2)",[uA,uB]);
 if(secure)await pg.exec(migration("20261209210500_access_by_user.sql"));
 if(secure)await query("insert into profiles(id,full_name,user_id) values ($1,'Account A',$2),($3,'Account B',$4)",[a.profileId,uA,b.profileId,uB]);
 else await query("insert into profiles(id,full_name) values ($1,'Account A'),($2,'Account B')",[a.profileId,b.profileId]);
 await as(a);
 const r=await createRecord(db,a,"campaigns",form("A campaign"));campaignId=r.id!;
},30000);
afterAll(async()=>{await pg.close()});
describe("PR05: real PostgreSQL roles A/B; direct queries",()=>{
 it("T1/T2: creation and read-back 201/200",async()=>{await as(a);const r=await createRecord(db,a,"campaigns",form("New campaign"));expect(r.status).toBe(201);expect((await readCampaign(db,a,r.id!)).status).toBe(200);console.log("A create 201, read 200")});
 it("T2: bypass empty form -> 400",async()=>{await as(a);expect((await createRecord(db,a,"campaigns",form("   "))).status).toBe(400);console.log("Direct form submission: 400")});
 it("T3/T5: B foreign campaign -> 404",async()=>{await as(b);const r=await readCampaign(db,b,campaignId);console.log("B foreign campaign:",r.status);expect(r.status).toBe(404)});
 it("T3: direct SQL B returns zero rows",async()=>{await as(b);const r=await db.select("campaigns",{id:campaignId});console.log("B direct SELECT rows:",r.length);expect(r).toEqual([])});
 it("T2: no actor -> 401",async()=>{await as(null);expect((await createRecord(db,null,"campaigns",form("x"))).status).toBe(401)});
 it("T6: master creates session, foreign user cannot see it",async()=>{await as(a);const r=await createRecord(db,a,"sessions",form("Session","Notes"),campaignId);expect(r.status).toBe(201);await as(b);expect(await db.select("sessions",{id:r.id!})).toEqual([])});
 it("T4/T6: member can create character, but not session",async()=>{await as(a);await db.insert("campaign_members",{campaign_id:campaignId,profile_id:b.profileId});await as(b);expect((await createRecord(db,b,"characters",form("Hero"),campaignId)).status).toBe(201);expect((await createRecord(db,b,"sessions",form("No"),campaignId)).status).toBe(403)});
 it("T2: direct insert cannot impersonate owner",async()=>{await as(b);await expect(db.insert("campaigns",{name:"forged",master_id:a.profileId})).rejects.toThrow(/row-level security/i)});
 it("anon direct SQL denied",async()=>{await as(null);await expect(db.select("campaigns")).rejects.toThrow(/permission denied/i)});
});
