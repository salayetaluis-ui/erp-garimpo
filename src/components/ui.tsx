import Link from "next/link";
import { ArrowRight, ArrowUp, ArrowDown } from "lucide-react";
import { Topbar, LocationTag } from "./shell";
import { ctx } from "@/lib/ctx";
import { setting } from "@/lib/db";

export async function PageHead({ crumbs, title, sub, actions }: { crumbs: string[]; title: string; sub: string; actions?: React.ReactNode }) {
  const { lang, session, t } = await ctx();
  const location = await setting("location", "Manaus - AM");
  const roleName = t(`r_${session.role}` as any);
  return (
    <header className="relative -mx-7 -mt-6 px-7 pt-6 pb-5 mb-5 overflow-hidden">
      <img src="/img/header-excavator.jpg" alt="" className="absolute right-[12%] top-0 h-[150px] opacity-50 pointer-events-none select-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/70 to-bg/30 pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-bg to-transparent pointer-events-none" />
      <div className="relative z-10">
        <Topbar lang={lang} user={session.name} role={roleName} location={location} crumbs={crumbs} />
        <div className="flex items-end gap-6 mt-3">
          <div className="flex items-center gap-4">
            <span className="slash" />
            <div>
              <h1 className="font-cond font-bold text-[34px] leading-none tracking-tight">{title}</h1>
              <p className="text-zinc-300 mt-2 text-[15.5px]">{sub}</p>
            </div>
          </div>
          <div className="flex-1" />
          {actions}
          <LocationTag location={location} online={t("online")} />
        </div>
      </div>
    </header>
  );
}

export function Spark({ data, color = "#e11d2e", w = 96, h = 40 }: { data: number[]; color?: string; w?: number; h?: number }) {
  if (data.length < 2) return null;
  const mx = Math.max(...data), mn = Math.min(...data);
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - 3 - ((v - mn) / (mx - mn || 1)) * (h - 8)]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("");
  const id = `sp${Math.abs(data.reduce((a, b) => a * 31 + b, 7)) % 99999}`;
  return (
    <svg width={w} height={h} className="shrink-0">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".55" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={`${d}L${w} ${h}L0 ${h}z`} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function Kpi({ icon, value, unit, label, delta, up = true, spark, tone = "red", compact = false }: { icon: React.ReactNode; value: string; unit?: string; label: string; delta?: string; up?: boolean; spark?: number[]; tone?: "red" | "white"; compact?: boolean }) {
  const col = tone === "red" ? "#e11d2e" : "#d4d4d8";
  if (compact)
    return (
      <div className="panel relative px-4 py-3.5 flex items-center gap-3 min-w-0 overflow-hidden">
        <div className="shrink-0 text-zinc-200 [&_svg]:w-9 [&_svg]:h-9">{icon}</div>
        <div className="min-w-0">
          <div className="font-cond font-bold text-[27px] leading-none whitespace-nowrap">{value}</div>
          <div className="text-[13px] text-zinc-300 mt-1 whitespace-nowrap">{label}</div>
          {delta && <div className={`text-[12.5px] font-semibold mt-1 flex items-center gap-1 ${up ? "text-ok" : "text-red"}`}>{up ? <ArrowUp size={13} /> : <ArrowDown size={13} />}{delta}</div>}
        </div>
        {spark && <div className="absolute right-2.5 bottom-2 opacity-90"><Spark data={spark} w={64} h={28} color={col} /></div>}
      </div>
    );
  return (
    <div className="panel px-4 py-4 flex items-center gap-3.5 min-w-0">
      <div className="shrink-0 text-zinc-200">{icon}</div>
      <div className="min-w-0">
        <div className="font-cond font-bold text-[29px] leading-none whitespace-nowrap">{value}{unit && <span className="text-xl ml-1">{unit}</span>}</div>
        <div className="text-[13.5px] text-zinc-300 mt-1 leading-tight">{label}</div>
        {delta && <div className={`text-[13px] font-semibold mt-1 flex items-center gap-1 ${up ? "text-ok" : "text-red"}`}>{up ? <ArrowUp size={14} /> : <ArrowDown size={14} />}{delta}</div>}
      </div>
      <div className="flex-1" />
      {spark && <Spark data={spark} w={78} h={36} color={col} />}
    </div>
  );
}

export function Panel({ title, icon, more, href, children, className = "", right }: { title: string; icon?: React.ReactNode; more?: string; href?: string; children: React.ReactNode; className?: string; right?: React.ReactNode }) {
  return (
    <section className={`panel flex flex-col min-w-0 ${className}`}>
      <div className="panel-h">
        {icon && <span className="text-red">{icon}</span>}
        <h3>{title}</h3>
        {right}
        {more && href && <Link href={href} className="more">{more} <ArrowRight size={14} /></Link>}
      </div>
      <div className="flex-1 min-h-0">{children}</div>
    </section>
  );
}

export function Donut({ parts, size = 120, stroke = 16, center, sub }: { parts: { v: number; c: string }[]; size?: number; stroke?: number; center: string; sub?: string }) {
  const r = (size - stroke) / 2, C = 2 * Math.PI * r, tot = parts.reduce((a, p) => a + p.v, 0) || 1;
  let acc = 0;
  return (
    <svg width={size} height={size} className="shrink-0">
      <circle r={r} cx={size / 2} cy={size / 2} fill="none" stroke="#26262b" strokeWidth={stroke} />
      {parts.map((p, i) => {
        const len = (p.v / tot) * C;
        const el = <circle key={i} r={r} cx={size / 2} cy={size / 2} fill="none" stroke={p.c} strokeWidth={stroke} strokeDasharray={`${Math.max(len - 2, 0)} ${C}`} strokeDashoffset={-acc} transform={`rotate(-90 ${size / 2} ${size / 2})`} />;
        acc += len;
        return el;
      })}
      <text x="50%" y={sub ? "48%" : "54%"} textAnchor="middle" fill="#fff" fontSize={size * 0.22} fontWeight="700" fontFamily="Barlow Semi Condensed">{center}</text>
      {sub && <text x="50%" y="64%" textAnchor="middle" fill="#d4d4d8" fontSize={size * 0.1}>{sub}</text>}
    </svg>
  );
}

export function Legend({ items }: { items: { c: string; label: string; v: string }[] }) {
  return (
    <div className="flex-1 min-w-0 space-y-2.5 text-[13.5px]">
      {items.map((it) => (
        <div key={it.label} className="flex items-center gap-2.5 whitespace-nowrap"><span className="w-2.5 h-2.5 rounded-full" style={{ background: it.c }} /><span className="text-zinc-200">{it.label}</span><span className="ml-auto font-semibold">{it.v}</span></div>
      ))}
    </div>
  );
}

export function Bar({ pct, color = "#e11d2e" }: { pct: number; color?: string }) {
  return <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: color }} /></div>;
}

export function Avatar({ name, size = 34 }: { name: string; size?: number }) {
  const ini = name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("");
  const hue = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return <div className="rounded-md grid place-items-center font-bold text-[12px] shrink-0" style={{ width: size, height: size, background: `linear-gradient(140deg,hsl(${hue} 25% 32%),hsl(${hue} 30% 18%))` }}>{ini}</div>;
}

export function Flag({ c }: { c: string }) {
  if (c === "GY")
    return <svg width="20" height="13" viewBox="0 0 20 13" className="rounded-[2px] shrink-0"><rect width="20" height="13" fill="#009e49" /><path d="M0 0l20 6.5L0 13z" fill="#fff" /><path d="M0 .8l17.5 5.7L0 12.2z" fill="#fcd116" /><path d="M0 0l9 6.5L0 13z" fill="#000" /><path d="M0 1l7.6 5.5L0 12z" fill="#ce1126" /></svg>;
  return <svg width="20" height="13" viewBox="0 0 20 13" className="rounded-[2px] shrink-0"><rect width="20" height="13" fill="#009c3b" /><path d="M10 1.5L18 6.5 10 11.5 2 6.5z" fill="#ffdf00" /><circle cx="10" cy="6.5" r="2.8" fill="#002776" /></svg>;
}
