import type {Gateway,Row} from "../data/db/gateway";
import type {ActionResult} from "../action-result";
import {title,uuid,notes} from "../validation/fields";
export type Actor={userId:string;profileId:string};
export async function readCampaign(db:Gateway,actor:Actor|null,id:string):Promise<{status:401|404|200;row?:Row}> {
 if(!actor)return {status:401};
 if(!uuid(id))return {status:404};
 const row=(await db.select("campaigns",{id}))[0];
 return row?{status:200,row}:{status:404};
}
export async function createRecord(db:Gateway,actor:Actor|null,kind:"campaigns"|"characters"|"sessions",form:FormData,campaignId?:string):Promise<ActionResult>{
 if(!actor)return {status:401,message:"Спочатку увійдіть."};
 const name=title(form.get("name"));const note=notes(form.get("notes")??"");
 if(!name|| (kind==="sessions"&&note===null))return {status:400,fieldErrors:{name:!name?"Назва: 1–100 символів.":"Нотатки: до 2000 символів."}};
 if(kind!=="campaigns"){
 const check=await readCampaign(db,actor,campaignId??"");
 if(check.status!==200)return {status:404,message:"Кампанію не знайдено."};
 if(kind==="sessions"&&check.row?.master_id!==actor.profileId)return {status:403,message:"Лише майстер може додати сесію."};
 }
 const values:Row=kind==="campaigns"?{name,master_id:actor.profileId}:kind==="characters"?{name,campaign_id:campaignId!,owner_id:actor.profileId}:{title:name,campaign_id:campaignId!,notes:note!};
 try{const row=await db.insert(kind,values);return {status:201,id:row.id!};}
 catch(error){if(error instanceof Error&&/row-level security|permission denied/i.test(error.message))return {status:403,message:"Доступ заборонено."};throw error}
}
