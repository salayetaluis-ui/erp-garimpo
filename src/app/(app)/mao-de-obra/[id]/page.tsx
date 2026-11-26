import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileBadge, Receipt, Plus, MessageCircle } from "lucide-react";
import { ctx, daysUntil, today } from "@/lib/ctx";
import { q, q1 } from "@/lib/db";
import { PageHead, Panel, Avatar, Flag } from "@/components/ui";
import { docState, type Doc } from "@/lib/hr";
import { addDocument, addLedger, sendStatement } from "@/app/actions";
import { SubmitButton } from "@/components/submit";

export default async function WorkerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await ctx();
  const { t, money, lang } = c;
  const w = await q1<any>("select w.*, a.name area from workers w left join areas a on a.id=w.area_id where w.id=$1", [Number(id)]);
  if (!w) notFound();
  const docs = await q<Doc>("select * from documents where worker_id=$1 order by expires_on", [w.id]);
  const ledger = await q<{ id: number; date: string; description: string; amount: number }>("select * from ledger where worker_id=$1 order by date, id", [w.id]);
  const balance = ledger.reduce((a, l) => a + Number(l.amount), 0);
  const pay = { percent: `${w.pay_value}% ${lang === "pt" ? "da produção" : "of output"}`, daily: `${money(w.pay_value)} / ${lang === "pt" ? "dia" : "day"}`, monthly: `${money(w.pay_value)} / ${lang === "pt" ? "mês" : "month"}` }[w.pay_scheme as "percent"];
  const sendWa = sendStatement.bind(null, w.id);
  const types = ["passport", "medical", "asl", "work_permit", "operator_cert"];

  return (
    <>
      <PageHead crumbs={[t("nav_workforce"), w.name]} title={w.name} sub={`${w.job} · ${w.area} · ${w.code}`}
        actions={<Link href="/mao-de-obra" className="btn btn-ghost mr-4"><ArrowLeft size={16} />{t("back")}</Link>} />
      <div className="grid grid-cols-[340px_1fr_1fr] gap-4">
        <section className="panel p-5">
          <div className="flex items-center gap-4"><Avatar name={w.name} size={64} /><div><div className="font-cond font-bold text-xl">{w.name}</div><div className="text-mut text-sm">{w.code}</div></div></div>
          <dl className="mt-5 space-y-3 text-[14px]">
            {[[t("nationality"), <span key="n" className="flex items-center gap-2"><Flag c={w.nationality} />{w.nationality === "GY" ? t("guyana") : t("brazil")}</span>], [t("job"), w.job], [t("area"), w.area], [t("admission"), c.date(w.admission)], [t("pay_scheme"), pay], [t("phone"), w.phone ?? "—"]].map(([k, v], i) => (
              <div key={i} className="flex justify-between gap-4 border-b border-line pb-2"><dt className="text-mut">{k}</dt><dd className="text-right">{v}</dd></div>
            ))}
          </dl>
          <div className="mt-5 rounded-xl p-4 bg-gradient-to-br from-[#2a0a0e] to-[#120609] border border-red/40">
            <div className="text-xs text-zinc-300">{t("balance_due")}</div>
            <div className={`font-cond font-bold text-3xl mt-1 ${balance < 0 ? "text-red" : ""}`}>{money(balance)}</div>
          </div>
          <form action={sendWa} className="mt-3"><SubmitButton className="btn btn-ok w-full"><MessageCircle size={16} />{t("send_whatsapp")}</SubmitButton></form>
        </section>

        <Panel title={t("documents")} icon={<FileBadge size={20} />}>
          <table className="tbl"><thead><tr><th>{t("document")}</th><th>{t("number")}</th><th>{t("expires")}</th><th>{t("status")}</th></tr></thead>
            <tbody>{docs.map((d) => {
              const st = docState(d.expires_on), dd = daysUntil(d.expires_on);
              return <tr key={d.id}><td>{t(`d_${d.type}` as any)}</td><td className="text-zinc-300">{d.number}</td><td>{c.date(d.expires_on)}</td><td><span className={`badge ${st === "expired" ? "b-bad" : st === "expiring" ? "b-warn" : "b-ok"}`}>{st === "expired" ? t("expired") : st === "expiring" ? `${dd} ${t("days")}` : t("regular")}</span></td></tr>;
            })}</tbody></table>
          <form action={addDocument} className="p-4 border-t border-line grid grid-cols-[1.3fr_1fr_1fr_auto] gap-2 items-end">
            <input type="hidden" name="worker_id" value={w.id} />
            <div><label className="lbl">{t("document")}</label><select name="type" className="inp">{types.map((ty) => <option key={ty} value={ty}>{t(`d_${ty}` as any)}</option>)}</select></div>
            <div><label className="lbl">{t("number")}</label><input name="number" className="inp" required /></div>
            <div><label className="lbl">{t("expires")}</label><input name="expires_on" type="date" className="inp" required defaultValue={today()} /></div>
            <SubmitButton className="btn btn-red"><Plus size={16} /></SubmitButton>
          </form>
        </Panel>

        <Panel title={t("statement")} icon={<Receipt size={20} />}>
          <table className="tbl"><thead><tr><th>{t("date")}</th><th>{t("description")}</th><th className="r">{t("amount")}</th></tr></thead>
            <tbody>{ledger.map((l) => <tr key={l.id}><td className="text-zinc-300">{c.date(l.date)}</td><td>{l.description}</td><td className={`r font-semibold ${l.amount < 0 ? "text-red" : "text-ok"}`}>{l.amount < 0 ? "− " : "+ "}{money(Math.abs(l.amount))}</td></tr>)}
              <tr><td></td><td className="font-bold">{t("balance")}</td><td className="r font-bold">{money(balance)}</td></tr></tbody></table>
          <form action={addLedger} className="p-4 border-t border-line grid grid-cols-[90px_1.4fr_1fr_auto] gap-2 items-end">
            <input type="hidden" name="worker_id" value={w.id} />
            <div><label className="lbl">{t("kind")}</label><select name="sign" className="inp"><option value="-">−</option><option value="+">+</option></select></div>
            <div><label className="lbl">{t("description")}</label><input name="description" className="inp" required placeholder={lang === "pt" ? "Vale, adiantamento…" : "Advance…"} /></div>
            <div><label className="lbl">{t("amount")}</label><input name="amount" inputMode="decimal" className="inp" required /></div>
            <SubmitButton className="btn btn-red">{t("add_entry")}</SubmitButton>
          </form>
        </Panel>
      </div>
    </>
  );
}
