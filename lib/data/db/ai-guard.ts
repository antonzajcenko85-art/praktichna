import {db} from "./client";
import type {Guard} from "../../ai/session";
export function aiGuard():Guard {
 const s=db();
 return {
 async reserve(user_limit,app_limit){const {data,error}=await s.rpc("ai_reserve_call",{user_limit,app_limit});if(error)throw Error("AI budget unavailable");return data===true},
 async get(key){const {data,error}=await s.from("ai_cache").select("response").eq("cache_key",key).gt("expires_at",new Date().toISOString()).maybeSingle();if(error)throw Error("AI cache unavailable");return data?.response??null},
 async put(key,response){const {error}=await s.from("ai_cache").upsert({cache_key:key,response,expires_at:new Date(Date.now()+23*3600000+59*60000).toISOString()},{onConflict:"owner,cache_key"});if(error)throw Error("AI cache unavailable")},
 async hit(){const {error}=await s.rpc("ai_cache_hit");if(error)throw Error("AI cache log unavailable")}
 }
}
