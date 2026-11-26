import { MapPin, BarChart3, Construction, TriangleAlert, Coins, ArrowUp } from "lucide-react";
import { ctx, today } from "@/lib/ctx";
import { q, q1, setting } from "@/lib/db";
import { PageHead, Kpi, Panel, Donut, Legend, Bar } from "@/components/ui";
import { AreaChart } from "@/components/charts";
import OpsMap, { type MapEq } from "@/components/ops-map";
import { mapLabels, KpiIcons } from "@/components/labels";

export default async function Dashboard() {
  const c = await ctx();
  const { t, num, money, lang } = c;
  const d0 = today();
  const daily = await q<{ date: string; t: number; g: number }>("select date, sum(tons)::float t, sum(gold_g)::float g from production group by date order by date desc limit 12");
  const days = daily.reverse();
  const todayT = Number(days.find((d) => d.date === d0)?.t ?? 0);
  const prev = Number(days[days.length - 2]?.t ?? 0);
  const eq = await q<MapEq & { area_name: string }>("select e.id,e.code,e.name,e.type,e.status,e.lat,e.lng,e.fuel_pct as fuel,e.rate_th as rate,e.speed_kmh as speed,a.name as area from equipment e left join areas a on a.id=e.area_id order by e.id");
  const st = (s: string) => eq.filter((e) => e.status === s).length;
  const util = Math.round((st("operating") / (eq.length || 1)) * 100);
  const workers = await q1<{ n: number }>("select count(*)::int n from workers where active");
  const byArea = await q<{ name: string; thumb: string; t: number }>("select a.name, a.thumb, coalesce(sum(p.tons),0)::float t from areas a left join production p on p.area_id=a.id and p.date=$1 group by a.id order by a.id", [d0]);
  const areaTot = byArea.reduce((a, b) => a + Number(b.t), 0) || 1;
  const last7 = days.slice(-7);
  const events = await q<{ ts: string; level: string; text_pt: string; text_en: string }>("select * from events order by ts desc limit 5");
  const from30 = new Date(Date.now() - 30 * 86400000).toLocaleDateString("en-CA", { timeZone: "America/Manaus" });
  const fin = await q1<{ rev: number; exp: number }>("select coalesce(sum(amount) filter (where kind='revenue'),0)::float rev, coalesce(sum(amount) filter (where kind='expense'),0)::float exp from finance where date >= $1", [from30]);
  const goldMonth = await q1<{ g: number }>("select coalesce(sum(gold_g),0)::float g from production where date >= $1", [from30]);
  const rev = Number(fin?.rev ?? 0), exp = Number(fin?.exp ?? 0);
  const center: [number, number] = [Number(await setting("map_lat", "-6.25")), Number(await setting("map_lng", "-55.78"))];
  const lvl: Record<string, string> = { warn: "#f5b301", ok: "#22c55e", danger: "#e11d2e", info: "#3b82f6" };
  const delta = prev ? Math.round(((todayT - prev) / prev) * 100) : 0;

  return (
    <>
      <PageHead crumbs={[t("nav_operation"), t("nav_dashboard")]} title={t("dash_title")} sub={t("dash_sub")} />
      <div className="grid grid-cols-4 gap-4">
        <Kpi icon={KpiIcons.cart} value={num(todayT)} unit="t" label={t("kpi_prod_today")} delta={`${delta >= 0 ? "+" : ""}${delta}%`} up={delta >= 0} spark={days.map((d) => Number(d.t))} />
        <Kpi icon={KpiIcons.gear} value={`${util}%`} label={t("kpi_fleet_use")} delta="+5%" spark={[61, 64, 63, 70, 72, 71, 76, 79, 80, util]} tone="white" />
        <Kpi icon={<img src="/img/eq-excavator.jpg" alt="" className="w-[52px] h-[46px] object-cover rounded-md" />} value={String(st("operating"))} label={t("kpi_eq_field")} delta="+1" spark={[7, 8, 8, 9, 8, 9, 10, 9, 10, st("operating")]} />
        <Kpi icon={KpiIcons.workers} value={String(workers?.n ?? 0)} label={t("kpi_workers")} delta="+2" spark={[12, 13, 13, 14, 15, 15, 16, 17, 17, Number(workers?.n ?? 0)]} tone="white" />
      </div>

      <div className="grid grid-cols-[1fr_440px] gap-4 mt-4">
        <Panel title={t("map_title")} icon={<MapPin size={20} />}>
          <OpsMap center={center} items={eq} labels={mapLabels(lang)} height={392} />
        </Panel>
        <div className="flex flex-col gap-4">
          <Panel title={t("prod_by_area")} icon={<BarChart3 size={20} />} more={t("see_more")} href="/producao">
            <div className="px-4 pb-3 space-y-2">
              {byArea.map((a, i) => {
                const pct = Math.round((Number(a.t) / areaTot) * 100);
                return (
                  <div key={a.name} className="flex items-center gap-3">
                    <img src={a.thumb} alt="" className="w-[88px] h-[42px] object-cover rounded-md" />
                    <div className="w-24"><div className="text-[13.5px]">{a.name}</div><div className={`font-cond font-bold text-lg leading-tight ${i === 0 ? "text-red" : ""}`}>{num(Number(a.t))} t</div></div>
                    <div className="flex-1"><Bar pct={pct * 2.2} color={i === 0 ? "#e11d2e" : "#71717a"} /></div>
                    <div className="w-10 text-right text-sm">{pct}%</div>
                  </div>
                );
              })}
            </div>
          </Panel>
          <Panel title={t("eq_title")} icon={<Construction size={20} />} more={t("see_all")} href="/equipamentos" className="flex-1">
            <div className="flex items-center gap-6 px-5 pb-4">
              <Donut size={112} stroke={14} center={String(eq.length)} sub={t("total")} parts={[{ v: st("operating"), c: "#22c55e" }, { v: st("maintenance"), c: "#f5b301" }, { v: st("unavailable"), c: "#e11d2e" }, { v: st("available"), c: "#d4d4d8" }]} />
              <Legend items={[["#22c55e", "eq_operating", "operating"], ["#f5b301", "eq_maintenance", "maintenance"], ["#e11d2e", "eq_unavailable", "unavailable"], ["#d4d4d8", "eq_available", "available"]].map(([col, k, s]) => ({ c: col, label: t(k as any), v: String(st(s)) }))} />
            </div>
          </Panel>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_1.25fr_440px] gap-4 mt-4">
        <Panel title={t("prod_7d")} icon={<BarChart3 size={20} />}>
          <div className="px-4 pb-3"><AreaChart data={last7.map((d) => Math.round(Number(d.t)))} labels={last7.map((d) => c.short(d.date))} /></div>
        </Panel>
        <Panel title={t("alerts_events")} icon={<TriangleAlert size={20} />} more={t("see_all")} href="/equipamentos">
          <ul className="px-5 pb-3 space-y-2.5 text-[14px]">
            {events.map((e, i) => (
              <li key={i} className="flex items-center gap-4"><span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: lvl[e.level] ?? "#a1a1aa" }} /><span className="text-zinc-400 w-[62px] shrink-0 whitespace-nowrap">{c.time(e.ts)}</span><span className="truncate">{lang === "pt" ? e.text_pt : e.text_en}</span></li>
            ))}
          </ul>
        </Panel>
        <Panel title={t("fin_summary")} icon={<Coins size={20} />} more={t("see_report")} href="/financeiro">
          <div className="px-5 pb-4">
            <div className="flex items-center gap-4">
              {KpiIcons.coins}
              <div>
                <div className="font-cond font-bold text-[30px] leading-none">{money(rev)}</div>
                <div className="text-zinc-300 text-sm mt-1 flex items-center gap-3">{t("revenue_month")}<span className="text-ok font-semibold flex items-center gap-0.5"><ArrowUp size={13} />{num(Number(goldMonth?.g ?? 0))} g</span></div>
              </div>
            </div>
            <div className="grid grid-cols-3 mt-4 pt-3 border-t border-line text-center divide-x divide-line">
              <div><div className="font-cond font-bold text-lg">{money(exp)}</div><div className="text-xs text-mut">{t("costs")}</div></div>
              <div><div className="font-cond font-bold text-lg">{money(rev - exp)}</div><div className="text-xs text-mut">{t("profit")}</div></div>
              <div><div className="font-cond font-bold text-lg">{num(rev ? ((rev - exp) / rev) * 100 : 0, 1)}%</div><div className="text-xs text-mut">{t("margin")}</div></div>
            </div>
          </div>
        </Panel>
      </div>
    </>
  );
}
