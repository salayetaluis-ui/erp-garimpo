import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, X, PackageCheck, CircleDot, ShoppingCart } from "lucide-react";
import { ctx } from "@/lib/ctx";
import { q, q1 } from "@/lib/db";
import { PageHead, Panel } from "@/components/ui";
import { ProductArt } from "@/components/product-art";
import { statusCls, srcIcon } from "@/components/maps";
import { canApprove, canStock } from "@/lib/auth";
import Decide from "./decide";

export default async function RequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await ctx();
  const { t, money, lang, session } = c;
  const r = await q1<any>("select r.*, a.name area from purchase_requests r left join areas a on a.id=r.area_id where r.id=$1", [Number(id)]);
  if (!r) notFound();
  const items = await q<any>("select i.*, p.name_pt, p.name_en, p.unit_pt, p.unit_en, p.art, p.stock from purchase_items i join products p on p.id=i.product_id where i.request_id=$1 order by i.id", [r.id]);
  const Icon = srcIcon[r.source];
  const steps = [
    { k: "created", label: lang === "pt" ? "Pedido criado" : "Request created", who: r.requested_by, at: r.created_at, done: true },
    { k: "decision", label: r.status === "rejected" ? t("rq_rejected") : t("rq_approved"), who: r.decided_by, at: r.status !== "pending" ? r.decided_at : null, done: r.status !== "pending", bad: r.status === "rejected" },
    { k: "delivered", label: t("rq_delivered"), who: r.status === "delivered" ? r.decided_by : null, at: r.status === "delivered" ? r.decided_at : null, done: r.status === "delivered" },
  ];
  return (
    <>
      <PageHead crumbs={[t("nav_purchases"), r.code]} title={`${t("request")} ${r.code}`} sub={`${r.requested_by} · ${r.area} · ${c.dateTime(r.created_at)}`}
        actions={<Link href="/compras" className="btn btn-ghost mr-4"><ArrowLeft size={16} />{t("back")}</Link>} />
      <div className="grid grid-cols-[1fr_380px] gap-4 items-start">
        <Panel title={lang === "pt" ? "Itens do pedido" : "Request items"} icon={<ShoppingCart size={20} />} right={<span className={`badge ${statusCls[r.status]} ml-auto`}>{t(`rq_${r.status}` as any)}</span>}>
          <table className="tbl">
            <thead><tr><th>{t("product")}</th>{items.some((i: any) => i.raw_text) && <th>{t("written")}</th>}<th className="r">{t("qty")}</th><th className="r">{t("unit_price")}</th><th className="r">{t("stock")}</th><th className="r">{t("total")}</th></tr></thead>
            <tbody>
              {items.map((i: any) => (
                <tr key={i.id}>
                  <td><div className="flex items-center gap-3"><div className="w-11 h-11 rounded-lg bg-zinc-200 grid place-items-center"><ProductArt art={i.art} size={36} /></div><div><div className="font-semibold">{lang === "pt" ? i.name_pt : i.name_en}</div><div className="text-xs text-mut">{lang === "pt" ? i.unit_pt : i.unit_en}</div></div></div></td>
                  {items.some((x: any) => x.raw_text) && <td className="text-[#93b4ff]" style={{ fontFamily: "Caveat, cursive", fontSize: 20 }}>{i.raw_text}</td>}
                  <td className="r font-bold">{Number(i.qty)}</td><td className="r">{money(i.price)}</td><td className="r">{Number(i.stock)}</td><td className="r font-semibold">{money(i.qty * i.price)}</td>
                </tr>
              ))}
              <tr><td colSpan={items.some((i: any) => i.raw_text) ? 5 : 4} className="r font-bold">{t("total")}</td><td className="r font-cond font-bold text-xl">{money(r.total)}</td></tr>
            </tbody>
          </table>
          {r.notes && <p className="px-5 py-4 text-sm text-zinc-300 border-t border-line"><b>{t("notes")}:</b> {r.notes}</p>}
        </Panel>
        <div className="space-y-4">
          <section className="panel p-5">
            <div className="flex items-center gap-2 text-sm text-zinc-300 mb-4"><Icon size={16} className="text-red" />{t("source")}: <b className="text-white">{t(`src_${r.source}` as any)}</b></div>
            <ol className="space-y-4">
              {steps.map((s) => (
                <li key={s.k} className="flex gap-3">
                  <span className={`w-7 h-7 rounded-full grid place-items-center shrink-0 ${s.done ? (s.bad ? "bg-red" : "bg-ok") : "bg-zinc-800 text-zinc-500"}`}>{s.done ? (s.bad ? <X size={14} /> : <Check size={14} />) : <CircleDot size={14} />}</span>
                  <div><div className={`font-semibold ${s.done ? "" : "text-zinc-500"}`}>{s.label}</div>{s.at && <div className="text-xs text-mut">{s.who} · {c.dateTime(s.at)}</div>}</div>
                </li>
              ))}
            </ol>
          </section>
          <Decide id={r.id} status={r.status} lang={lang} approver={canApprove(session.role)} stocker={canStock(session.role)} />
        </div>
      </div>
    </>
  );
}
