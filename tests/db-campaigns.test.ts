import { beforeAll,afterAll,afterEach,describe,it,expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { useDatabase, type Gateway, type Row } from "../lib/data/db/gateway";
import { createCampaign,getCampaign,listCampaigns,updateCampaign,deleteCampaign,createCharacter,listCharacters,createSession,listSessions } from "../lib/data/db/campaigns";
const pg=new PGlite();
const schema=readFileSync("supabase/migrations/20261209205200_create_schema.sql","utf8");
async function query<T extends Row=Row>(sql:string,values:unknown[]=[]){return (await pg.query<T>(sql,values)).rows}
const ident=(s:string)=>{if(!/^[a-z_]+$/.test(s))throw Error("invalid identifier");return '"'+s+'"'};
const adapter:Gateway={
 async select(table,where={}) {const entries=Object.entries(where);return query("select * from "+ident(table)+(entries.length?" where "+entries.map(([k],i)=>ident(k)+" = $"+(i+1)).join(" and "):""),entries.map(([,v])=>v))},
 async insert(table,values) {const e=Object.entries(values);return (await query("insert into "+ident(table)+" ("+e.map(([k])=>ident(k)).join(",")+") values ("+e.map((_,i)=>"$"+(i+1)).join(",")+") returning *",e.map(([,v])=>v)))[0]},
 async update(table,id,values) {const e=Object.entries(values);return (await query("update "+ident(table)+" set "+e.map(([k],i)=>ident(k)+"=$"+(i+1)).join(",")+" where id=$"+(e.length+1)+" returning *",[...e.map(([,v])=>v),id]))[0]??null},
 async remove(table,id) {await query("delete from "+ident(table)+" where id=$1",[id])}
};
beforeAll(async()=>{await pg.exec("create role anon; create role authenticated;");await pg.exec(schema);if(process.env.PR4_SECOND_MIGRATION==="1")await pg.exec(readFileSync("supabase/migrations/20261209205300_add_campaigns_description.sql","utf8"));await pg.exec("set role anon");useDatabase(adapter)},30000);
afterEach(async()=>{await pg.exec("delete from campaigns; delete from profiles;");expect(await query("select id from campaigns")).toEqual([]);expect(await query("select id from profiles")).toEqual([])});
afterAll(async()=>{useDatabase();await pg.close()});
const name=()=> "test-"+crypto.randomUUID();
describe("Операції в локальному PostgreSQL (PGlite)",()=>{
 it("створена кампанія читається назад",async()=>{const n=name();const c=await createCampaign(n);expect(c.id).not.toBe("");expect(await getCampaign(c.id)).toMatchObject({name:n});expect(await listCampaigns()).toContainEqual(c)});
 it("видалена кампанія не знаходиться",async()=>{const c=await createCampaign(name());expect(await getCampaign(c.id)).not.toBeNull();await deleteCampaign(c.id);expect(await getCampaign(c.id)).toBeNull()});
 it("обов'язкова назва не приймає порожнє значення",async()=>{await expect(createCampaign("   ")).rejects.toThrow()});
 it("оновлення змінює назву кампанії",async()=>{const c=await createCampaign(name());const n=name();expect(await updateCampaign(c.id,n)).toMatchObject({name:n});expect(await getCampaign(c.id)).toMatchObject({name:n})});
 it("персонаж, сесія і членство прив'язані до кампанії",async()=>{const c=await createCampaign(name());const ch=await createCharacter(c.id,"Арен");const s=await createSession(c.id,"Подорож","Нотатки");expect(await listCharacters(c.id)).toContainEqual(ch);expect(await listSessions(c.id)).toContainEqual(s);expect(await query("select id from campaign_members where campaign_id=$1",[c.id])).toHaveLength(1)});
});
