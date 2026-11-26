import Link from "next/link";
import { ShoppingCart, Sparkles, Clock, CircleCheck, PackageCheck, Wallet, LayoutGrid } from "lucide-react";
import { ctx } from "@/lib/ctx";
import { q } from "@/lib/db";
import { PageHead, Kpi, Panel } from "@/components/ui";
import { statusCls, srcIcon } from "@/components/maps";


export default async function Purchases({ searchParams }: { searchParams: Promise<{ st?: string }> }) {
  const { st = "" } = await searchParams;
  const c = await ctx();
  const { t, num, money } = c;
  const all = await q<{ id: number; code: string; status: string; source: string; requested_by: string; area: string; total: number; created_at: string; n: number }>(
    "select r.*, a.name area, (select count(*)::int from purchase_items i where i.request_id=r.id) n from purchase_requests r left join areas a on a.id=r.area_id order by r.id desc");
  const rows = all.filter((r) => !st || r.status === st);
  const cnt = (s: string) => all.filter((r) => r.status === s).length;
  const pendingTotal = all.filter((r) => r.status === "pending").reduce((a, r) => a + Number(r.total), 0);
  const tabs = ["", "pending", "approved", "delivered", "rejected"];
  return (
    <>
      <PageHead crumbs={[t("nav_purchases")]} title={t("pur_title")} sub={t("pur_sub")} actions={
        <div className="flex gap-2 mr-4">
          <Link href="/compras/ia" className="btn btn-ghost"><Sparkles size={16} className="text-red" />{t("ai_title").split(" ").slice(0, 3).join(" ")}</Link>
          <Link href="/compras/novo" className="btn btn-red"><ShoppingCart size={16} />{t("new_request")}</Link>
        </div>} />
      <div className="grid grid-cols-4 gap-4">
        <Kpi icon={<Clock size={38} className="text-warn" />} value={num(cnt("pending"))} label={t("rq_pending")} tone="white" />
        <Kpi icon={<Wallet size={38} />} value={money(pendingTotal, 0)} label={`${t("total")} · ${t("awaiting")}`} tone="white" />
        <Kpi icon={<CircleCheck size={38} className="text-blue" />} value={num(cnt("approved"))} label={t("rq_approved")} tone="white" />
        <Kpi icon={<PackageCheck size={38} className="text-ok" />} value={num(cnt("delivered"))} label={t("rq_delivered")} tone="white" />
      </div>
      <Panel className="mt-4" title={t("requests")} icon={<ShoppingCart size={20} />} right={
        <div className="ml-auto flex gap-1 bg-black/40 rounded-lg p-1">
          {tabs.map((s) => <Link key={s} href={s ? `/compras?st=${s}` : "/compras"} className={`px-3 py-1 rounded-md text-[13px] font-semibold ${st === s ? "bg-red text-white" : "text-zinc-300 hover:text-white"}`}>{s ? t(`rq_${s}` as any) : t("all")}</Link>)}
        </div>}>
        <table className="tbl">
          <thead><tr><th>{t("request")}</th><th>{t("date")}</th><th>{t("requester")}</th><th>{t("area")}</th><th>{t("source")}</th><th className="r">{t("items")}</th><th className="r">{t("total")}</th><th>{t("status")}</th><th></th></tr></thead>
          <tbody>{rows.map((r) => {
            const Icon = srcIcon[r.source] ?? LayoutGrid;
            return (
              <tr key={r.id}>
                <td className="font-semibold"><Link href={`/compras/${r.id}`} className="hover:text-red">{r.code}</Link></td>
                <td className="text-zinc-300 whitespace-nowrap">{c.dateTime(r.created_at)}</td>
                <td>{r.requested_by}</td><td>{r.area}</td>
                <td><span className="flex items-center gap-2 text-zinc-200"><Icon size={15} className="text-red" />{t(`src_${r.source}` as any)}</span></td>
                <td className="r">{r.n}</td><td className="r font-semibold whitespace-nowrap">{money(r.total)}</td>
                <td><span className={`badge ${statusCls[r.status]}`}>{t(`rq_${r.status}` as any)}</span></td>
                <td className="r"><Link href={`/compras/${r.id}`} className="btn btn-ghost !py-1 !px-3 text-xs">{t("details")}</Link></td>
              </tr>
            );
          })}</tbody>
        </table>
      </Panel>
    </>
  );
}
