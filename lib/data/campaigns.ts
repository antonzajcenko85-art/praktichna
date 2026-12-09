import { withMockMode } from "./mock-mode";
type Campaign = { id: string; name: string; master: string };
type Character = { id: string; campaignId: string; name: string; owner: string };
type Session = { id: string; campaignId: string; title: string; notes: string };
const shared=globalThis as typeof globalThis & {questbookCampaigns?:Campaign[];questbookCharacters?:Character[];questbookSessions?:Session[]};
const campaigns: Campaign[] = shared.questbookCampaigns ??= [{id:"1",name:"Легенда Срібного лісу",master:"Майстер"}];
const characters: Character[] = shared.questbookCharacters ??= [{id:"1",campaignId:"1",name:"Арен",owner:"Гравець"}];
const sessions: Session[] = shared.questbookSessions ??= [{id:"1",campaignId:"1",title:"Перша подорож",notes:"Герої прибули до міста."}];
export async function listCampaigns() { return withMockMode(campaigns.map(x=>({...x}))); }
export async function createCampaign(name:string) { if(!name.trim()) throw Error("Введіть назву"); const item={id:crypto.randomUUID(),name:name.trim(),master:"Майстер"}; campaigns.push(item); return {...item}; }
export async function listCharacters(id:string) { return withMockMode(characters.filter(x=>x.campaignId===id).map(x=>({...x}))); }
export async function createCharacter(id:string,name:string) { if(!name.trim() || !campaigns.some(x=>x.id===id)) throw Error("Некоректні дані"); const item={id:crypto.randomUUID(),campaignId:id,name:name.trim(),owner:"Гравець"}; characters.push(item); return {...item}; }
export async function listSessions(id:string) { return withMockMode(sessions.filter(x=>x.campaignId===id).map(x=>({...x}))); }
export async function createSession(id:string,title:string,notes:string) { if(!title.trim() || !campaigns.some(x=>x.id===id)) throw Error("Некоректні дані"); const item={id:crypto.randomUUID(),campaignId:id,title:title.trim(),notes}; sessions.push(item); return {...item}; }
