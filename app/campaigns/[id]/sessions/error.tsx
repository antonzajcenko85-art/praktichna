"use client";
import Link from "next/link";
export default function ErrorPage({reset}:{reset:()=>void}){return <main className="panel status error"><h1>Не вдалося завантажити дані</h1><p>Повторіть запит або поверніться до кампаній.</p><div className="links"><button onClick={reset}>Спробувати ще раз</button><Link href="/">На головну</Link></div></main>}
