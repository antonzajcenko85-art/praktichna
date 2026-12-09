import { db } from "./client";
export type Row = Record<string, string | null>;
export interface Gateway {
  select(table:string, where?:Row):Promise<Row[]>;
  insert(table:string, values:Row):Promise<Row>;
  update(table:string,id:string,values:Row):Promise<Row|null>;
  remove(table:string,id:string):Promise<void>;
}
function assertResult<T>(data:T,error:{message:string}|null):T {if(error) throw Error(error.message); return data;}
const supabase:Gateway = {
 async select(table,where={}) {let q=db().from(table).select("*");for(const [key,value] of Object.entries(where))q=value===null?q.is(key,null):q.eq(key,value);const {data,error}=await q;return assertResult(data,error) as Row[];},
 async insert(table,values) {const {data,error}=await db().from(table).insert(values).select("*").single();return assertResult(data,error) as Row;},
 async update(table,id,values) {const {data,error}=await db().from(table).update(values).eq("id",id).select("*").maybeSingle();return assertResult(data,error) as Row|null;},
 async remove(table,id) {const {error}=await db().from(table).delete().eq("id",id);if(error)throw Error(error.message);}
};
let backend:Gateway=supabase;
export const database=()=>backend;
// Explicit local PostgreSQL gateway is used only by integration tests; default is Supabase.
export function useDatabase(gateway?:Gateway){backend=gateway??supabase}
