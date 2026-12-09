"use server";
import {gateway,actor} from "@/lib/server/live";
import {generateSession} from "@/lib/ai/session";
import type {ActionResult} from "@/lib/action-result";
import {revalidatePath} from "next/cache";
import {aiGuard} from "@/lib/data/db/ai-guard";
export async function generate(campaignId:string,_:ActionResult|null,form:FormData){
 const g=gateway();const guard=aiGuard();
 const r=await generateSession(g,guard,await actor(g),campaignId,form.get("draft"));if(r.status===201)revalidatePath("/campaigns/"+campaignId+"/sessions");return r;
}
