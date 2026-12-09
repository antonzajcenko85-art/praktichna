import Link from "next/link";
import {revalidatePath} from "next/cache";
import {ActionForm} from "@/components/action-form";
import {gateway,actor,signedIn} from "@/lib/server/live";
import {createRecord} from "@/lib/server/endpoints";
import type {ActionResult} from "@/lib/action-result";
async function add(_:ActionResult|null,form:FormData){"use server";const g=gateway();const r=await createRecord(g,await actor(g),"campaigns",form);if(r.status===201)revalidatePath("/");return r}
export default async function Page(){const g=gateway();await signedIn(g);const items=await g.select("campaigns");const profiles=await g.select("profiles");return <main><nav className="nav"><Link href="/login">Акаунт / Вийти</Link></nav><div className="eyebrow">ПРИГОДИ / КАМПАНІЇ</div><h1>Кампанії</h1><p className="subtitle">Тільки ваші кампанії та кампанії, у яких ви учасник.</p><section className="panel"><h2>Нова кампанія</h2><ActionForm action={add}><label>Назва кампанії<input name="name" required maxLength={100} placeholder="Назва пригоди"/></label><button>Додати кампанію</button></ActionForm></section>{items.length===0?<div className="panel status"><h2>Кампаній ще немає</h2></div>:items.map(item=><article className="record" key={item.id}><small>МАЙСТЕР · {profiles.find(p=>p.id===item.master_id)?.full_name??"—"}</small><h2>{item.name}</h2><div className="links"><Link href={'/campaigns/'+item.id+'/characters'}>Персонажі</Link><Link href={'/campaigns/'+item.id+'/sessions'}>Історія сесій</Link></div></article>)}</main>}

export const dynamic = "force-dynamic";
