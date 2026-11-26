import { Package, TriangleAlert, Wallet, ArrowDownToLine, ArrowUpFromLine, History } from "lucide-react";
import { ctx } from "@/lib/ctx";
import { q } from "@/lib/db";
import { PageHead, Kpi, Panel, Bar } from "@/components/ui";
import { ProductArt } from "@/components/product-art";
import { adjustStock } from "@/app/actions";
import { SubmitButton } from "@/components/submit";

export default async function Warehouse() {
  const c = await ctx();
  const { t, num, money, lang } = c;
  const prods = await q<any>("select * from products order by category, id");
  const moves = await q<any>("select m.*, p.name_pt, p.name_en from stock_moves m join products p on p.id=m.product_id order by m.id desc limit 12");
  const low = prods.filter((p: any) => Number(p.stock) <= Number(p.min_stock));
  const value = prods.reduce((a: number, p: any) => a + Number(p.stock) * Number(p.price), 0);
  const name = (p: any) => (lang === "pt" ? p.name_pt : p.name_en);
  return (
    <>
      <PageHead crumbs={[t("nav_warehouse")]} title={t("wh_title")} sub={t("wh_sub")} />
      <div className="grid grid-cols-3 gap-4">
        <Kpi icon={<Package size={38} />} value={num(prods.length)} label={t("product") + "s"} tone="white" />
        <Kpi icon={<Wallet size={38} />} value={money(value, 0)} label={t("stock_value")} tone="white" />
        <Kpi icon={<TriangleAlert size={38} className="text-red" />} value={num(low.length)} label={t("low_items")} up={false} />
      </div>
      <div className="grid grid-cols-[1fr_380px] gap-4 mt-4 items-start">
        <Panel title={t("stock")} icon={<Package size={20} />}>
          <table className="tbl">
            <thead><tr><th>{t("product")}</th><th>{t("category")}</th><th className="r">{t("unit_price")}</th><th className="w-48">{t("stock")} / {t("min")}</th><th className="r">{t("stock_value")}</th><th>{t("status")}</th></tr></thead>
            <tbody>{prods.map((p: any) => {
              const st = Number(p.stock), mn = Number(p.min_stock);
              return (
                <tr key={p.id}>
                  <td><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-lg bg-zinc-200 grid place-items-center"><ProductArt art={p.art} size={32} /></div><div><div className="font-medium">{name(p)}</div><div className="text-xs text-mut">{p.sku} · {lang === "pt" ? p.unit_pt : p.unit_en}</div></div></div></td>
                  <td>{t(`c_${p.category}` as any)}</td><td className="r">{money(p.price)}</td>
                  <td><div className="flex items-center gap-2"><span className="w-16 font-semibold">{st} / {mn}</span><div className="flex-1"><Bar pct={(st / Math.max(mn * 2, 1)) * 100} color={st <= mn ? "#e11d2e" : "#22c55e"} /></div></div></td>
                  <td className="r">{money(st * Number(p.price), 0)}</td>
                  <td>{st <= 0 ? <span className="badge b-bad">{t("out")}</span> : st <= mn ? <span className="badge b-warn">{t("low")}</span> : <span className="badge b-ok">OK</span>}</td>
                </tr>
              );
            })}</tbody>
          </table>
        </Panel>
        <div className="space-y-4">
          <Panel title={t("adjust")} icon={<ArrowDownToLine size={20} />}>
            <form action={adjustStock} className="px-5 pb-5 space-y-3">
              <div><label className="lbl">{t("product")}</label><select name="product_id" className="inp">{prods.map((p: any) => <option key={p.id} value={p.id}>{name(p)}</option>)}</select></div>
              <div className="grid grid-cols-2 gap-2">
                <div><label className="lbl">{t("kind")}</label><select name="dir" className="inp"><option value="in">{t("entry")}</option><option value="out">{t("exit")}</option></select></div>
                <div><label className="lbl">{t("qty")}</label><input name="qty" inputMode="decimal" required className="inp" /></div>
              </div>
              <div><label className="lbl">{t("reason")}</label><input name="reason" className="inp" placeholder={lang === "pt" ? "Compra de fornecedor, NF…" : "Supplier purchase…"} /></div>
              <SubmitButton className="btn btn-red w-full">{t("save")}</SubmitButton>
            </form>
          </Panel>
          <Panel title={t("moves")} icon={<History size={20} />}>
            <ul className="px-5 pb-4 space-y-2.5 text-[13.5px]">{moves.map((m: any) => (
              <li key={m.id} className="flex items-center gap-3">
                {Number(m.qty) > 0 ? <ArrowDownToLine size={16} className="text-ok shrink-0" /> : <ArrowUpFromLine size={16} className="text-red shrink-0" />}
                <div className="flex-1 min-w-0"><div className="truncate">{name(m)}</div><div className="text-xs text-mut truncate">{m.reason} · {m.ref} · {c.dateTime(m.created_at)}</div></div>
                <b className={Number(m.qty) > 0 ? "text-ok" : "text-red"}>{Number(m.qty) > 0 ? "+" : ""}{Number(m.qty)}</b>
              </li>))}</ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
