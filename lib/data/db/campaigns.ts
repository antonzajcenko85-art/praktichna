// ЗАГЛУШКА: реалізація на кроці 13
export type Campaign={id:string;name:string;master:string}
export type Character={id:string;campaignId:string;name:string;owner:string}
export type Session={id:string;campaignId:string;title:string;notes:string}
export async function listCampaigns():Promise<Campaign[]>{return []}
export async function createCampaign(name:string):Promise<Campaign>{return {id:"",name,master:""}}
export async function getCampaign(id:string):Promise<Campaign|null>{return null}
export async function updateCampaign(id:string,name:string):Promise<Campaign|null>{return null}
export async function deleteCampaign(id:string):Promise<void>{}
export async function listCharacters(id:string):Promise<Character[]>{return []}
export async function createCharacter(id:string,name:string):Promise<Character>{return {id:"",campaignId:id,name,owner:""}}
export async function listSessions(id:string):Promise<Session[]>{return []}
export async function createSession(id:string,title:string,notes:string):Promise<Session>{return {id:"",campaignId:id,title,notes}}
