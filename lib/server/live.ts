import { db } from "../data/db/client";
import type {Gateway,Row} from "../data/db/gateway";
import type {Actor} from "./endpoints";
import {redirect} from "next/navigation";
export function gateway():Gateway {
 const client=db();
 function result<T>(data:T,error:{message:string}|null):T{if(error)throw Error(error.message);return data}
 return {
 async select(table,where={}){let q=client.from(table).select("*");for(const [k,v] of Object.entries(where))q=v===null?q.is(k,null):q.eq(k,v);const {data,error}=await q;return result(data,error) as Row[]},
 async insert(table,values){const {data,error}=await client.from(table).insert(values).select("*").single();return result(data,error) as Row},
 async update(table,id,values){const {data,error}=await client.from(table).update(values).eq("id",id).select("*").maybeSingle();return result(data,error) as Row|null},
 async remove(table,id){const {error}=await client.from(table).delete().eq("id",id);if(error)throw Error(error.message)}
 }
}
export async function actor(g:Gateway):Promise<Actor|null>{
 const {data,error}=await db().auth.getUser();if(error||!data.user)return null;
 const u=data.user;
 let p=(await g.select("profiles",{user_id:u.id}))[0];
 if(!p){try{p=await g.insert("profiles",{user_id:u.id,full_name:String(u.user_metadata.full_name||"Гравець").slice(0,100)})}catch(e){p=(await g.select("profiles",{user_id:u.id}))[0];if(!p)throw e}}
 return {userId:u.id,profileId:p.id!}
}
export async function signedIn(g:Gateway){const a=await actor(g);if(!a)redirect("/login");return a}
