import { Pickaxe, Plus, BarChart3, Coins, Target } from "lucide-react";
import { ctx, today } from "@/lib/ctx";
import { q } from "@/lib/db";
import { PageHead, Kpi, Panel, Bar } from "@/components/ui";
import { AreaChart } from "@/components/charts";
import { addProduction } from "@/app/actions";
import { SubmitButton } from "@/components/submit";
import { KpiIcons } from "@/components/labels";

export default async function Production() {
  const c = await ctx();
  const { t, num, money } = c;
  const d0 = today();
  const from30 = new Date(Date.now() - 29 * 86400000).toLocaleDateString("en-CA", { timeZone: "America/Manaus" });
  const areas = await q<{ id: number; name: string; thumb: string; target_t: number; t: number; g: number; td: number }>(
    "select a.*, coalesce(sum(p.tons) filter (where p.date >= $1),0)::float t, coalesce(sum(p.gold_g) filter (where p.date >= $1),0)::float g, coalesce(sum(p.tons) filter (where p.date = $2),0)::float td from areas a left join production p on p.area_id=a.id group by a.id order by a.id", [from30, d0]);
  const daily = await q<{ date: string; t: number; g: number }>("select date, sum(tons)::float t, sum(gold_g)::float g from production where date >= $1 group by date order by date", [from30]);
  const rows = await q<any>("select p.*, a.name area from production p left join areas a on a.id=p.area_id order by p.date desc, p.id desc limit 24");
  const totT = areas.reduce((a, x) => a + Number(x.t), 0), totG = areas.reduce((a, x) => a + Number(x.g), 0);
  const todayT = areas.reduce((a, x) => a + Number(x.td), 0);
  const target = areas.reduce((a, x) => a + Number(x.target_t), 0);
  const gp = Number((await q<{ value: string }>("select value from settings where key='gold_price'"))[0]?.value ?? 0);
  const last14 = daily.slice(-14);
  return (
    <>
      <PageHead crumbs={[t("nav_production")]} title={t("prod_title")} sub={t("prod_sub")} />
      <div className="grid grid-cols-4 gap-4">
        <Kpi icon={KpiIcons.cart} value={num(todayT)} unit="t" label={t("kpi_prod_today")} spark={daily.slice(-10).map((d) => Number(d.t))} />
        <Kpi icon={<Target size={40} />} value={`${Math.round((todayT / (target || 1)) * 100)}%`} label={`${t("target")}: ${num(target)} t/${t("today").toLowerCase()}`} tone="white" />
        <Kpi icon={<Pickaxe size={40} />} value={num(totT)} unit="t" label={`${t("month_total")} (30d)`} tone="white" />
        <Kpi icon={<Coins size={40} className="text-warn" />} value={num(totG)} unit="g" label={`${t("gold")} · ≈ ${money(totG * gp, 0)}`} spark={daily.slice(-10).map((d) => Number(d.g))} />
      </div>
      <div className="grid grid-cols-[1fr_420px] gap-4 mt-4">
        <Panel title={`${t("prod_7d").replace("7", "14")}`} icon={<BarChart3 size={20} />}>
          <div className="px-4 pb-3"><AreaChart data={last14.map((d) => Math.round(Number(d.t)))} labels={last14.map((d, i) => (i % 2 ? "" : c.short(d.date)))} w={620} h={190} /></div>
        </Panel>
        <Panel title={t("new_prod")} icon={<Plus size={20} />}>
          <form action={addProduction} className="px-5 pb-5 grid grid-cols-2 gap-3">
            <div><label className="lbl">{t("date")}</label><input type="date" name="date" defaultValue={d0} className="inp" /></div>
            <div><label className="lbl">{t("area")}</label><select name="area_id" className="inp">{areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
            <div><label className="lbl">{t("tons")}</label><input name="tons" inputMode="decimal" required className="inp" /></div>
            <div><label className="lbl">{t("gold")}</label><input name="gold_g" inputMode="decimal" className="inp" /></div>
            <div className="col-span-2"><label className="lbl">{t("notes")}</label><input name="notes" className="inp" /></div>
            <SubmitButton className="btn btn-red col-span-2"><Plus size={16} />{t("new_prod")}</SubmitButton>
          </form>
        </Panel>
      </div>
      <div className="grid grid-cols-[420px_1fr] gap-4 mt-4">
        <Panel title={t("prod_by_area")} icon={<BarChart3 size={20} />}>
          <div className="px-4 pb-4 space-y-3">{areas.map((a) => {
            const pct = (Number(a.td) / Number(a.target_t)) * 100;
            return (
              <div key={a.id} className="flex items-center gap-3">
                <img src={a.thumb} alt="" className="w-20 h-11 rounded-md object-cover" />
                <div className="flex-1"><div className="flex justify-between text-[13.5px]"><span>{a.name}</span><b>{num(Number(a.td))} / {num(Number(a.target_t))} t</b></div><div className="mt-1.5"><Bar pct={pct} color={pct >= 100 ? "#22c55e" : pct >= 85 ? "#f5b301" : "#e11d2e"} /></div></div>
              </div>);
          })}</div>
        </Panel>
        <Panel title={lang(c.lang, "Lançamentos recentes", "Recent entries")} icon={<Pickaxe size={20} />}>
          <div className="max-h-[300px] scroll-y"><table className="tbl"><thead className="sticky top-0 bg-[#121215]"><tr><th>{t("date")}</th><th>{t("area")}</th><th className="r">{t("tons")}</th><th className="r">{t("gold")}</th><th>{t("created_by")}</th><th>{t("notes")}</th></tr></thead>
            <tbody>{rows.map((r: any) => <tr key={r.id}><td>{c.date(r.date)}</td><td>{r.area}</td><td className="r font-semibold">{num(Number(r.tons))}</td><td className="r">{num(Number(r.gold_g), 1)}</td><td className="text-zinc-300">{r.created_by}</td><td className="text-zinc-400">{r.notes}</td></tr>)}</tbody></table></div>
        </Panel>
      </div>
    </>
  );
}

const lang = (l: string, pt: string, en: string) => (l === "pt" ? pt : en);
