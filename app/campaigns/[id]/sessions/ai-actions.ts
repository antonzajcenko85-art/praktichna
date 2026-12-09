"use server";
import {gateway,actor} from "@/lib/server/live";
import {generateSession,type Guard} from "@/lib/ai/session";
import type {ActionResult} from "@/lib/action-result";
import {revalidatePath} from "next/cache";
export async function generate(campaignId:string,_:ActionResult|null,form:FormData){
 const g=gateway();const guard:Guard={reserve:async()=>true,get:async()=>null,put:async()=>{},hit:async()=>{}};
 const r=await generateSession(g,guard,await actor(g),campaignId,form.get("draft"));if(r.status===201)revalidatePath("/campaigns/"+campaignId+"/sessions");return r;
}
