import Link from "next/link";
import { FileText, TriangleAlert, Clock, ShieldCheck } from "lucide-react";
import { ctx, daysUntil } from "@/lib/ctx";
import { q } from "@/lib/db";
import { PageHead, Kpi, Panel, Avatar, Flag } from "@/components/ui";
import { docState } from "@/lib/hr";

export default async function Documents({ searchParams }: { searchParams: Promise<{ st?: string; type?: string }> }) {
  const { st = "", type = "" } = await searchParams;
  const c = await ctx();
  const { t, num } = c;
  const docs = await q<{ id: number; type: string; number: string; expires_on: string; worker: string; wid: number; nationality: string; area: string }>(
    "select d.*, w.name worker, w.id wid, w.nationality, a.name area from documents d join workers w on w.id=d.worker_id left join areas a on a.id=w.area_id order by d.expires_on");
  const rows = docs.filter((d) => (!st || docState(d.expires_on) === st) && (!type || d.type === type));
  const n = (s: string) => docs.filter((d) => docState(d.expires_on) === s).length;
  const types = ["passport", "medical", "asl", "work_permit", "operator_cert"];
  return (
    <>
      <PageHead crumbs={[t("nav_workforce"), t("nav_documents")]} title={t("docs_title")} sub={t("docs_sub")} />
      <div className="grid grid-cols-4 gap-4">
        <Kpi icon={<FileText size={38} />} value={num(docs.length)} label={t("documents")} tone="white" />
        <Kpi icon={<ShieldCheck size={38} className="text-ok" />} value={num(n("regular"))} label={t("regular")} tone="white" />
        <Kpi icon={<Clock size={38} className="text-warn" />} value={num(n("expiring"))} label={t("wf_soon")} />
        <Kpi icon={<TriangleAlert size={38} className="text-red" />} value={num(n("expired"))} label={t("wf_expired")} />
      </div>
      <Panel className="mt-4" title={t("expiry_center")} icon={<FileText size={20} />} right={
        <form className="ml-auto flex gap-2" action="/documentacao">
          <select name="type" defaultValue={type} className="inp !py-1.5 w-52 text-sm"><option value="">{t("document")}: {t("all")}</option>{types.map((x) => <option key={x} value={x}>{t(`d_${x}` as any)}</option>)}</select>
          <select name="st" defaultValue={st} className="inp !py-1.5 w-44 text-sm"><option value="">{t("status")}: {t("all")}</option><option value="regular">{t("regular")}</option><option value="expiring">{t("expiring_soon")}</option><option value="expired">{t("expired")}</option></select>
          <button className="btn btn-ghost !py-1.5">{t("filter")}</button>
        </form>}>
        <table className="tbl"><thead><tr><th>{t("collaborators")}</th><th>{t("nationality")}</th><th>{t("area")}</th><th>{t("document")}</th><th>{t("number")}</th><th>{t("expires")}</th><th>{t("status")}</th></tr></thead>
          <tbody>{rows.map((d) => {
            const s = docState(d.expires_on), dd = daysUntil(d.expires_on);
            return (
              <tr key={d.id}>
                <td><Link href={`/mao-de-obra/${d.wid}`} className="flex items-center gap-3 hover:text-red"><Avatar name={d.worker} size={30} />{d.worker}</Link></td>
                <td><Flag c={d.nationality} /></td><td>{d.area}</td><td>{t(`d_${d.type}` as any)}</td><td className="text-zinc-300">{d.number}</td><td>{c.date(d.expires_on)}</td>
                <td><span className={`badge ${s === "expired" ? "b-bad" : s === "expiring" ? (dd <= 15 ? "b-orange" : "b-warn") : "b-ok"}`}>{s === "expired" ? `${t("expired")} · ${-dd} ${t("days")}` : s === "expiring" ? `${dd} ${t("days")}` : t("regular")}</span></td>
              </tr>
            );
          })}</tbody></table>
      </Panel>
    </>
  );
}
