import { ShieldCheck, ShieldAlert, Plus, Play, Check, X, Square } from "lucide-react";
import { ctx, today } from "@/lib/ctx";
import { q } from "@/lib/db";
import { PageHead, Kpi, Panel } from "@/components/ui";
import { addPtw, setPtwStatus } from "@/app/actions";
import { SubmitButton } from "@/components/submit";
import { canApprove } from "@/lib/auth";

export default async function Ptw() {
  const c = await ctx();
  const { t, num, session } = c;
  const list = await q<{ id: number; code: string; activity: string; area: string; status: string; valid_until: string; requested_by: string; approved_by: string | null; created_at: string }>(
    "select p.*, a.name area from ptw p left join areas a on a.id=p.area_id order by split_part(p.code,'-',2)::int desc limit 40");
  const areas = await q<{ id: number; name: string }>("select id,name from areas order by id");
  const all = await q<{ status: string; n: number }>("select status, count(*)::int n from ptw group by status");
  const n = (s: string) => Number(all.find((x) => x.status === s)?.n ?? 0);
  const cls: Record<string, string> = { pending: "b-blue", approved: "b-ok", in_progress: "b-ok", closed: "b-mut", rejected: "b-bad" };
  const approver = canApprove(session.role);
  const acts = ["Trabalho em Altura", "Manutenção Elétrica", "Operação de Máquinas", "Escavações", "Desmonte Hidráulico", "Espaço Confinado", "Trabalho a Quente"];
  return (
    <>
      <PageHead crumbs={[t("nav_workforce"), t("nav_ptw")]} title={t("ptw_title")} sub={t("ptw_sub")} />
      <div className="grid grid-cols-4 gap-4">
        <Kpi icon={<ShieldAlert size={38} className="text-blue" />} value={num(n("pending"))} label={t("ptw_pending")} tone="white" />
        <Kpi icon={<ShieldCheck size={38} className="text-ok" />} value={num(n("approved"))} label={t("ptw_approved")} tone="white" />
        <Kpi icon={<Play size={38} className="text-ok" />} value={num(n("in_progress"))} label={t("ptw_in_progress")} tone="white" />
        <Kpi icon={<Square size={36} />} value={num(n("closed"))} label={t("ptw_closed")} tone="white" />
      </div>
      <div className="grid grid-cols-[1fr_360px] gap-4 mt-4">
        <Panel title={t("ptw_title")} icon={<ShieldCheck size={20} />}>
          <div className="max-h-[560px] scroll-y">
            <table className="tbl"><thead className="sticky top-0 bg-[#121215]"><tr><th>{t("ptw_no")}</th><th>{t("activity")}</th><th>{t("area")}</th><th>{t("requested_by")}</th><th>{t("validity")}</th><th>{t("status")}</th><th className="r">{t("actions")}</th></tr></thead>
              <tbody>{list.map((p) => (
                <tr key={p.id}>
                  <td className="font-semibold">{p.code}</td><td>{p.activity}</td><td>{p.area}</td><td className="text-zinc-300">{p.requested_by}</td><td>{c.date(p.valid_until)}</td>
                  <td><span className={`badge ${cls[p.status]}`}>{t(`ptw_${p.status}` as any)}</span></td>
                  <td className="r"><div className="flex gap-1.5 justify-end">
                    {p.status === "pending" && approver && <>
                      <form action={setPtwStatus.bind(null, p.id, "approved")}><SubmitButton className="btn btn-ok !px-2.5 !py-1 text-xs"><Check size={14} />{t("approve")}</SubmitButton></form>
                      <form action={setPtwStatus.bind(null, p.id, "rejected")}><SubmitButton className="btn btn-ghost !px-2.5 !py-1 text-xs"><X size={14} /></SubmitButton></form></>}
                    {p.status === "approved" && <form action={setPtwStatus.bind(null, p.id, "in_progress")}><SubmitButton className="btn btn-ghost !px-2.5 !py-1 text-xs"><Play size={14} />{t("start")}</SubmitButton></form>}
                    {p.status === "in_progress" && <form action={setPtwStatus.bind(null, p.id, "closed")}><SubmitButton className="btn btn-ghost !px-2.5 !py-1 text-xs"><Square size={13} />{t("close")}</SubmitButton></form>}
                  </div></td>
                </tr>))}</tbody></table>
          </div>
        </Panel>
        <Panel title={t("new_ptw")} icon={<Plus size={20} />}>
          <form action={addPtw} className="px-5 pb-5 space-y-3">
            <div><label className="lbl">{t("activity")}</label><select name="activity" className="inp">{acts.map((a) => <option key={a}>{a}</option>)}</select></div>
            <div><label className="lbl">{t("area")}</label><select name="area_id" className="inp">{areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
            <div><label className="lbl">{t("validity")}</label><input type="date" name="valid_until" defaultValue={today()} className="inp" /></div>
            <SubmitButton className="btn btn-red w-full"><Plus size={16} />{t("new_ptw")}</SubmitButton>
            {!approver && <p className="text-xs text-mut">{t("owner_approves")}</p>}
          </form>
        </Panel>
      </div>
    </>
  );
}
