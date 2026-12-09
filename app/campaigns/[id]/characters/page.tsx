import Link from "next/link";
import {notFound} from "next/navigation";
import {revalidatePath} from "next/cache";
import {ActionForm} from "@/components/action-form";
import {gateway,actor,signedIn} from "@/lib/server/live";
import {createRecord,readCampaign} from "@/lib/server/endpoints";
import type {ActionResult} from "@/lib/action-result";
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;const g=gateway();const a=await signedIn(g);if((await readCampaign(g,a,id)).status!==200)notFound();const items=await g.select("characters",{campaign_id:id});const profiles=await g.select("profiles");async function add(_:ActionResult|null,form:FormData){"use server";const db=gateway();const r=await createRecord(db,await actor(db),"characters",form,id);if(r.status===201)revalidatePath('/campaigns/'+id+'/characters');return r}return <main><nav className="nav"><Link href="/">Кампанії</Link><Link href={'/campaigns/'+id+'/sessions'}>Історія сесій</Link></nav><h1>Персонажі</h1><p className="subtitle">Герої поточної кампанії.</p><section className="panel"><h2>Новий персонаж</h2><ActionForm action={add}><label>Ім’я персонажа<input name="name" required maxLength={100} placeholder="Ім’я героя"/></label><button>Додати персонажа</button></ActionForm></section>{items.length===0?<div className="panel status"><h2>Персонажів ще немає</h2></div>:items.map(item=><article className="record" key={item.id}><small>ВЛАСНИК · {profiles.find(p=>p.id===item.owner_id)?.full_name??"—"}</small><h2>{item.name}</h2></article>)}</main>}

export const dynamic = "force-dynamic";
