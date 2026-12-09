import { withMockMode } from "./mock-mode";
type Campaign = { id: string; name: string; master: string };
type Character = { id: string; campaignId: string; name: string; owner: string };
type Session = { id: string; campaignId: string; title: string; notes: string };
const campaigns: Campaign[] = [{id:"1",name:"Легенда Срібного лісу",master:"Майстер"}];
const characters: Character[] = [{id:"1",campaignId:"1",name:"Арен",owner:"Гравець"}];
const sessions: Session[] = [{id:"1",campaignId:"1",title:"Перша подорож",notes:"Герої прибули до міста."}];
export async function listCampaigns() { throw Error("Not implemented"); }
export async function createCampaign(name:string) { throw Error("Not implemented"); }
export async function listCharacters(id:string) { throw Error("Not implemented"); }
export async function createCharacter(id:string,name:string) { throw Error("Not implemented"); }
export async function listSessions(id:string) { throw Error("Not implemented"); }
export async function createSession(id:string,title:string,notes:string) { throw Error("Not implemented"); }
