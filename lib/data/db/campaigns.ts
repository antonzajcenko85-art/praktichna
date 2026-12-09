import { database, type Row } from "./gateway";
export type Campaign={id:string;name:string;master:string}
export type Character={id:string;campaignId:string;name:string;owner:string}
export type Session={id:string;campaignId:string;title:string;notes:string}
const text=(row:Row,key:string)=>row[key]??"";
async function profileName(id:string){return text((await database().select("profiles",{id}))[0]??{},"full_name")}
async function profile(name:string){const existing=(await database().select("profiles",{full_name:name}))[0];return existing??await database().insert("profiles",{full_name:name})}
async function campaign(row:Row):Promise<Campaign>{return {id:text(row,"id"),name:text(row,"name"),master:await profileName(text(row,"master_id"))}}
async function character(row:Row):Promise<Character>{return {id:text(row,"id"),campaignId:text(row,"campaign_id"),name:text(row,"name"),owner:await profileName(text(row,"owner_id"))}}
function session(row:Row):Session{return {id:text(row,"id"),campaignId:text(row,"campaign_id"),title:text(row,"title"),notes:text(row,"notes")}}
export async function listCampaigns(){return Promise.all((await database().select("campaigns")).map(campaign))}
export async function createCampaign(name:string){const master=await profile("Майстер");return campaign(await database().insert("campaigns",{name:name.trim(),master_id:text(master,"id")}))}
export async function getCampaign(id:string){const row=(await database().select("campaigns",{id}))[0];return row?campaign(row):null}
export async function updateCampaign(id:string,name:string){const row=await database().update("campaigns",id,{name:name.trim()});return row?campaign(row):null}
export async function deleteCampaign(id:string){await database().remove("campaigns",id)}
export async function listCharacters(id:string){return Promise.all((await database().select("characters",{campaign_id:id})).map(character))}
export async function createCharacter(id:string,name:string){const owner=await profile("Гравець");const ownerId=text(owner,"id");const row=await database().insert("characters",{campaign_id:id,name:name.trim(),owner_id:ownerId});const found=await database().select("campaign_members",{campaign_id:id,profile_id:ownerId});if(!found.length)await database().insert("campaign_members",{campaign_id:id,profile_id:ownerId});return character(row)}
export async function listSessions(id:string){return (await database().select("sessions",{campaign_id:id})).map(session)}
export async function createSession(id:string,title:string,notes:string){return session(await database().insert("sessions",{campaign_id:id,title:title.trim(),notes}))}
