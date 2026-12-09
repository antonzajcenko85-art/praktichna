"use server";
import {gateway,actor} from "@/lib/server/live";
import {reportSession,resolveReport} from "@/lib/server/moderation";
import type {ActionResult} from "@/lib/action-result";
import {revalidatePath} from "next/cache";
export async function report(campaignId:string,sessionId:string,_:ActionResult|null,form:FormData){
 const g=gateway();const r=await reportSession(g,await actor(g),campaignId,sessionId,form.get("reason"));if(r.status===201)revalidatePath("/campaigns/"+campaignId+"/sessions");return r
}
export async function resolve(campaignId:string,reportId:string,_:ActionResult|null,_form:FormData){
 void _;void _form;const g=gateway();const r=await resolveReport(g,await actor(g),campaignId,reportId);if(r.status===200)revalidatePath("/campaigns/"+campaignId+"/sessions");return r
}
