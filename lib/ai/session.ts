import {askModel} from "./model";
import type {ActionResult} from "../action-result";
import type {Actor} from "../server/endpoints";
import {readCampaign,createRecord} from "../server/endpoints";
import type {Gateway} from "../data/db/gateway";
export type Guard={reserve(userLimit:number,appLimit:number):Promise<boolean>;get(key:string):Promise<unknown>;put(key:string,value:unknown):Promise<void>;hit():Promise<void>};
export async function generateSession(g:Gateway,guard:Guard,a:Actor|null,campaignId:string,input:unknown):Promise<ActionResult>{
 if(!a)return {status:401};const check=await readCampaign(g,a,campaignId);if(check.status!==200)return {status:404};if(check.row?.master_id!==a.profileId)return {status:403};
 try{
 const reply=await askModel({system:"Перетвори нотатки на JSON {campaign:1,title,notes}. "+String(input),user:""});
 const data=JSON.parse(reply.text);const f=new FormData();f.set("name",String(data.title??""));f.set("notes",String(data.notes??""));return createRecord(g,a,"sessions",f,campaignId);
 }catch{return {status:400,message:"Помилка моделі"}}
}
