import "./globals.css";
import Link from "next/link";
import type {ReactNode} from "react";
export const metadata={title:"Questbook — Менеджер D&D-кампанії",description:"Кампанії, персонажі й записи ігрових сесій"};
export default function Layout({children}:{children:ReactNode}){return <html lang="uk"><body><header><Link href="/" className="brand">QUESTBOOK <span> / МЕНЕДЖЕР КАМПАНІЇ</span></Link><span className="pill">Навчальна демонстрація</span></header><div className="shell">{children}</div><footer>Questbook · Дані макетні · Без підключення до бази</footer></body></html>}
