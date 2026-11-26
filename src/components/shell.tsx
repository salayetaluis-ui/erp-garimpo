"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import {
  House, Pickaxe, Construction, Truck, Users, FileText, ShieldCheck, ShoppingCart, Package,
  Wallet, MessageCircle, Settings, Bell, Calendar, MapPin, LogOut,
} from "lucide-react";
import { dict, type Lang } from "@/lib/i18n";
import { setLang, logout } from "@/app/actions";

export function Logo({ big = false }: { big?: boolean }) {
  return (
    <div className="flex flex-col">
      <svg viewBox="0 0 120 40" className={big ? "w-36" : "w-[104px]"} aria-hidden>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${18 + i * 34} 2h22L${18 + i * 34 - 16} 38H${18 + i * 34 - 38}z`} fill={i === 2 ? "#e11d2e" : "#d4d4d8"} />
        ))}
      </svg>
      <div className={`font-cond font-bold leading-[1.02] ${big ? "text-3xl mt-2" : "text-[23px] mt-1.5"}`}>
        ERP<br /><span className="pl-3.5">Garimpo</span>
      </div>
    </div>
  );
}

const NAV: [string, keyof (typeof dict)["pt"], any][] = [
  ["/", "nav_dashboard", House],
  ["/producao", "nav_production", Pickaxe],
  ["/equipamentos", "nav_equipment", Construction],
  ["/frota", "nav_fleet", Truck],
  ["/mao-de-obra", "nav_workforce", Users],
  ["/documentacao", "nav_documents", FileText],
  ["/ptw", "nav_ptw", ShieldCheck],
  ["/compras", "nav_purchases", ShoppingCart],
  ["/almoxarifado", "nav_warehouse", Package],
  ["/financeiro", "nav_finance", Wallet],
  ["/whatsapp", "nav_whatsapp", MessageCircle],
  ["/configuracoes", "nav_settings", Settings],
];

export function Sidebar({ lang, pending }: { lang: Lang; pending: number }) {
  const path = usePathname();
  const t = dict[lang];
  return (
    <aside className="w-[244px] shrink-0 bg-[#060608] border-r border-line flex flex-col h-screen sticky top-0">
      <div className="px-7 pt-7 pb-6 [@media(max-height:760px)]:pt-4 [@media(max-height:760px)]:pb-3"><Link href="/"><Logo /></Link></div>
      <nav className="flex-1 px-3 space-y-0.5 scroll-y">
        {NAV.map(([href, key, Icon]) => {
          const on = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <Link key={href} href={href}
              className={`flex items-center gap-3.5 px-4 py-2.5 [@media(max-height:760px)]:py-1.5 rounded-lg text-[14px] transition ${on ? "bg-gradient-to-r from-[#e11d2e] to-[#a3101b] text-white font-semibold shadow-[0_8px_22px_-10px_rgba(225,29,46,.9)]" : "text-zinc-300 hover:bg-white/5 hover:text-white"}`}>
              <Icon size={19} strokeWidth={1.8} />
              <span className="leading-tight">{t[key]}</span>
              {href === "/compras" && pending > 0 && <span className="ml-auto text-[11px] font-bold bg-white text-red px-1.5 rounded-full">{pending}</span>}
            </Link>
          );
        })}
      </nav>
      <div className="relative h-[190px] mt-2 overflow-hidden shrink-0 [@media(max-height:860px)]:hidden">
        <img src="/img/side-excavator.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060608] via-transparent to-[#060608]/90" />
        <div className="absolute left-6 bottom-5 text-[17px] leading-tight font-medium">{t.tagline1}<br />{t.tagline2}</div>
      </div>
    </aside>
  );
}

export function Topbar({ lang, user, role, location, crumbs }: { lang: Lang; user: string; role: string; location: string; crumbs: string[] }) {
  const t = dict[lang];
  const router = useRouter();
  const [busy, start] = useTransition();
  const today = new Date().toLocaleDateString(lang === "pt" ? "pt-BR" : "en-US", { day: "2-digit", month: "short", year: "numeric" });
  const swap = (l: Lang) => start(async () => { await setLang(l); router.refresh(); });
  return (
    <div className="flex items-center gap-3 text-sm">
      <div className="flex items-center gap-2 text-zinc-400">
        <House size={15} />
        {crumbs.map((c, i) => <span key={i} className={i === crumbs.length - 1 ? "text-white" : ""}>› {c}</span>)}
      </div>
      <div className="flex-1" />
      <div className="flex items-center gap-2 border border-line bg-panel/80 rounded-xl px-3.5 py-2"><Calendar size={16} className="text-zinc-400" />{today}</div>
      <div className={`flex border border-line rounded-xl p-1 bg-panel/80 ${busy ? "opacity-60" : ""}`}>
        {(["pt", "en"] as Lang[]).map((l) => (
          <button key={l} onClick={() => swap(l)} className={`px-2.5 py-1 rounded-lg text-xs font-bold ${lang === l ? "bg-red text-white" : "text-zinc-400 hover:text-white"}`}>{l.toUpperCase()}</button>
        ))}
      </div>
      <Link href="/" className="relative w-10 h-10 grid place-items-center rounded-full border border-line bg-panel/80"><Bell size={17} /><span className="absolute -top-1 -right-1 w-[18px] h-[18px] rounded-full bg-red text-[10px] font-bold grid place-items-center">3</span></Link>
      <div className="group relative">
        <button className="w-10 h-10 rounded-full border border-line bg-panel/80 font-bold">{user[0]}</button>
        <div className="hidden group-focus-within:block absolute right-0 top-12 z-[1000] w-56 panel p-3">
          <div className="font-semibold">{user}</div>
          <div className="text-xs text-mut mb-3">{role}</div>
          <button onClick={() => start(async () => { await logout(); router.push("/login"); })} className="btn btn-ghost w-full"><LogOut size={15} />{t.logout}</button>
        </div>
      </div>
      <div className="sr-only">{location}</div>
    </div>
  );
}

export function LocationTag({ location, online }: { location: string; online: string }) {
  return (
    <div className="text-right">
      <div className="flex items-center gap-1.5 justify-end text-[15px] font-medium"><MapPin size={17} className="text-ok" />{location}</div>
      <div className="flex items-center gap-1.5 justify-end text-[13px] text-ok"><span className="w-2 h-2 rounded-full bg-ok" />{online}</div>
    </div>
  );
}
