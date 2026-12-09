import {generate} from "./ai-actions";
import {modelConfigured} from "@/lib/ai/model";
import Link from "next/link";
import {notFound} from "next/navigation";
import {revalidatePath} from "next/cache";
import {ActionForm} from "@/components/action-form";
import {LiveRefresh} from "@/components/live-refresh";
import {gateway,actor,signedIn} from "@/lib/server/live";
import {createRecord,readCampaign} from "@/lib/server/endpoints";
import type {ActionResult} from "@/lib/action-result";
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;const g=gateway();const a=await signedIn(g);const check=await readCampaign(g,a,id);if(check.status!==200)notFound();const items=await g.select("sessions",{campaign_id:id});async function add(_:ActionResult|null,form:FormData){"use server";const db=gateway();const r=await createRecord(db,await actor(db),"sessions",form,id);if(r.status===201)revalidatePath('/campaigns/'+id+'/sessions');return r}return <main><LiveRefresh table="sessions"/><nav className="nav"><Link href="/">Кампанії</Link><Link href={'/campaigns/'+id+'/characters'}>Персонажі</Link></nav><h1>Історія сесій</h1><p className="subtitle">Записи пригод поточної кампанії.</p>{check.row?.master_id===a.profileId&&<section className="panel"><h2>Нова сесія</h2><ActionForm action={add}><label>Назва сесії<input name="name" required maxLength={100} placeholder="Назва сесії"/></label><label>Нотатки<textarea name="notes" maxLength={2000} placeholder="Що відбулося під час гри"/></label><button>Додати сесію</button></ActionForm></section>}{check.row?.master_id===a.profileId&&<section className="panel"><h2>Створити сесію з нотаток (ШІ)</h2>{modelConfigured()?<ActionForm action={generate.bind(null,id)}><label>Вигадані нотатки<textarea name="draft" required maxLength={1000} placeholder="Події пригоди"/></label><button>Створити запис</button></ActionForm>:<p>Функція ШІ тимчасово недоступна. Додайте сесію вручну.</p>}</section>}{items.length===0?<div className="panel status"><h2>Сесій ще немає</h2></div>:items.map(item=><article className="record" key={item.id}><h2>{item.title}</h2><p>{item.notes}</p></article>)}</main>}

export const dynamic = "force-dynamic";
