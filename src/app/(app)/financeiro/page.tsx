import { Wallet, TrendingUp, TrendingDown, Landmark, Plus, Receipt } from "lucide-react";
import { ctx, today } from "@/lib/ctx";
import { q } from "@/lib/db";
import { PageHead, Kpi, Panel, Bar } from "@/components/ui";
import { addFinance } from "@/app/actions";
import { SubmitButton } from "@/components/submit";

export default async function Finance() {
  const c = await ctx();
  const { t, money, num } = c;
  const from30 = new Date(Date.now() - 29 * 86400000).toLocaleDateString("en-CA", { timeZone: "America/Manaus" });
  const rows = await q<any>("select * from finance order by date desc, id desc limit 40");
  const sums = await q<{ kind: string; category: string; v: number }>("select kind, category, sum(amount)::float v from finance where date >= $1 group by 1,2 order by v desc", [from30]);
  const rev = sums.filter((s) => s.kind === "revenue").reduce((a, s) => a + s.v, 0);
  const exp = sums.filter((s) => s.kind === "expense").reduce((a, s) => a + s.v, 0);
  const expCats = sums.filter((s) => s.kind === "expense");
  const cats = ["Venda de ouro", "Combustível", "Folha", "Alimentação", "Peças e manutenção", "Logística", "Outros"];
  return (
    <>
      <PageHead crumbs={[t("nav_finance")]} title={t("fin_title")} sub={t("fin_sub")} />
      <div className="grid grid-cols-4 gap-4">
        <Kpi icon={<TrendingUp size={38} className="text-ok" />} value={money(rev, 0)} label={`${t("revenue")} · 30d`} tone="white" />
        <Kpi icon={<TrendingDown size={38} className="text-red" />} value={money(exp, 0)} label={`${t("expense")} · 30d`} />
        <Kpi icon={<Landmark size={38} />} value={money(rev - exp, 0)} label={t("result")} tone="white" />
        <Kpi icon={<Wallet size={38} className="text-warn" />} value={`${num(rev ? ((rev - exp) / rev) * 100 : 0, 1)}%`} label={t("margin")} tone="white" />
      </div>
      <div className="grid grid-cols-[1fr_400px] gap-4 mt-4 items-start">
        <Panel title={c.lang === "pt" ? "Lançamentos" : "Entries"} icon={<Receipt size={20} />}>
          <div className="max-h-[600px] scroll-y"><table className="tbl"><thead className="sticky top-0 bg-[#121215]"><tr><th>{t("date")}</th><th>{t("kind")}</th><th>{t("category")}</th><th>{t("description")}</th><th className="r">{t("amount")}</th></tr></thead>
            <tbody>{rows.map((r: any) => <tr key={r.id}><td>{c.date(r.date)}</td><td><span className={`badge ${r.kind === "revenue" ? "b-ok" : "b-mut"}`}>{t(r.kind)}</span></td><td>{r.category}</td><td className="text-zinc-300">{r.description}</td><td className={`r font-semibold ${r.kind === "revenue" ? "text-ok" : ""}`}>{r.kind === "revenue" ? "+ " : "− "}{money(r.amount)}</td></tr>)}</tbody></table></div>
        </Panel>
        <div className="space-y-4">
          <Panel title={t("by_category")} icon={<TrendingDown size={20} />}>
            <div className="px-5 pb-5 space-y-3">{expCats.map((s) => (
              <div key={s.category}><div className="flex justify-between text-[13.5px] mb-1"><span>{s.category}</span><b>{money(s.v, 0)} · {Math.round((s.v / exp) * 100)}%</b></div><Bar pct={(s.v / exp) * 100} /></div>
            ))}</div>
          </Panel>
          <Panel title={t("new_entry")} icon={<Plus size={20} />}>
            <form action={addFinance} className="px-5 pb-5 grid grid-cols-2 gap-3">
              <div><label className="lbl">{t("date")}</label><input type="date" name="date" defaultValue={today()} className="inp" /></div>
              <div><label className="lbl">{t("kind")}</label><select name="kind" className="inp"><option value="expense">{t("expense")}</option><option value="revenue">{t("revenue")}</option></select></div>
              <div className="col-span-2"><label className="lbl">{t("category")}</label><select name="category" className="inp">{cats.map((x) => <option key={x}>{x}</option>)}</select></div>
              <div className="col-span-2"><label className="lbl">{t("description")}</label><input name="description" required className="inp" /></div>
              <div className="col-span-2"><label className="lbl">{t("amount")}</label><input name="amount" inputMode="decimal" required className="inp" /></div>
              <SubmitButton className="btn btn-red col-span-2"><Plus size={16} />{t("save")}</SubmitButton>
            </form>
          </Panel>
        </div>
      </div>
    </>
  );
}
