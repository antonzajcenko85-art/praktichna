import {uuid} from "../validation/fields";
import type {ActionResult} from "../action-result";
import type {Gateway} from "../data/db/gateway";
import {readCampaign,type Actor} from "./endpoints";
export async function reportSession(db:Gateway,a:Actor|null,campaignId:string,sessionId:string,reason:unknown):Promise<ActionResult>{
 if(!a)return {status:401};if(typeof reason!=="string"||!reason.trim()||reason.length>500)return {status:400,fieldErrors:{reason:"Причина: 1–500 символів."}};
 if(!uuid(sessionId)||(await readCampaign(db,a,campaignId)).status!==200)return {status:404};
 if(!(await db.select("sessions",{id:sessionId,campaign_id:campaignId})).length)return {status:404};
 try{const row=await db.insert("session_reports",{session_id:sessionId,reporter_id:a.profileId,reason:reason.trim()});return {status:201,id:row.id!,message:"Скаргу надіслано."}}catch(e){if(e instanceof Error&&/row-level security|permission denied/i.test(e.message))return {status:403};throw e}
}
export async function resolveReport(db:Gateway,a:Actor|null,campaignId:string,reportId:string):Promise<ActionResult>{
 if(!a)return {status:401};const c=await readCampaign(db,a,campaignId);if(c.status!==200||!uuid(reportId))return {status:404};if(c.row?.master_id!==a.profileId)return {status:403};
 const report=(await db.select("session_reports",{id:reportId}))[0];if(!report||!(await db.select("sessions",{id:report.session_id,campaign_id:campaignId})).length)return {status:404};
 const r=await db.update("session_reports",reportId,{status:"resolved"});return r?{status:200,message:"Скаргу розглянуто."}:{status:404};
}
