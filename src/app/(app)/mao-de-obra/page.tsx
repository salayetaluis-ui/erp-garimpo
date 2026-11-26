import Link from "next/link";
import { Users, HardHat, ShieldCheck, Clock, TriangleAlert, Ban, CalendarClock, Search, Plus, ChartColumn, ChartPie, TrendingUp, ShieldAlert, Ellipsis } from "lucide-react";
import { ctx, daysUntil } from "@/lib/ctx";
import { q } from "@/lib/db";
import { PageHead, Kpi, Panel, Donut, Legend, Avatar, Flag } from "@/components/ui";
import { Bars } from "@/components/charts";
import { workerDocs, docState, type Doc } from "@/lib/hr";

type W = { id: number; code: string; name: string; nationality: string; job: string; area: string; admission: string; active: boolean };

export default async function Workforce({ searchParams }: { searchParams: Promise<{ q?: string; st?: string }> }) {
  const { q: term = "", st = "" } = await searchParams;
  const c = await ctx();
  const { t, num, lang } = c;
  const workers = await q<W>("select w.*, a.name as area from workers w left join areas a on a.id=w.area_id order by w.name");
  const docs = await q<Doc & { worker: string }>("select d.*, w.name as worker from documents d join workers w on w.id=d.worker_id order by d.expires_on");
  const byW = new Map<number, Doc[]>();
  docs.forEach((d) => byW.set(d.worker_id, [...(byW.get(d.worker_id) ?? []), d]));
  const rows = workers.map((w) => ({ ...w, ...workerDocs(byW.get(w.id) ?? []) }));
  const filtered = rows.filter((r) => (!term || `${r.name} ${r.code}`.toLowerCase().includes(term.toLowerCase())) && (!st || r.state === st));
  const docSt = docs.map((d) => docState(d.expires_on));
  const cnt = (s: string) => docSt.filter((x) => x === s).length;
  const blocked = rows.filter((r) => r.blocked);
  const dl = (s: string) => t(`d_${s}` as any);
  const badge = (state: string, exp?: string) => {
    if (state === "expired") return <span className="badge b-bad">{t("expired")}</span>;
    if (state === "expiring") return <span className="badge b-warn">{lang === "pt" ? `Vence em ${daysUntil(exp!)}d` : `Due in ${daysUntil(exp!)}d`}</span>;
    return <span className="badge b-ok">{t("regular")}</span>;
  };

  const areaCount = new Map<string, number>();
  workers.forEach((w) => areaCount.set(w.area, (areaCount.get(w.area) ?? 0) + 1));
  const areaColors = ["#e11d2e", "#f87171", "#a1a1aa", "#e4e4e7"];
  const areas = [...areaCount.entries()];

  const ptwMonths = await q<{ m: string; n: number }>("select substr(created_at,1,7) m, count(*)::int n from ptw group by 1 order by 1 desc limit 5");
  const months = ptwMonths.reverse();
  const monthName = (m: string) => new Date(m + "-15").toLocaleDateString(lang === "pt" ? "pt-BR" : "en-US", { month: "short" }).replace(".", "");
  const ptws = await q<{ code: string; activity: string; area: string; status: string; valid_until: string }>("select p.code,p.activity,a.name area,p.status,p.valid_until from ptw p left join areas a on a.id=p.area_id order by split_part(p.code,'-',2)::int desc limit 4");
  const ptwBadge: Record<string, string> = { pending: "b-blue", approved: "b-ok", in_progress: "b-ok", closed: "b-mut", rejected: "b-bad" };
  const center = docs.filter((d) => daysUntil(d.expires_on) <= 45).sort((a, b) => a.expires_on.localeCompare(b.expires_on)).slice(0, 5);
  const pendingPtw = ptws.filter((p) => p.status === "pending");

  return (
    <>
      <PageHead crumbs={[t("nav_workforce")]} title={t("wf_title")} sub={t("wf_sub")}
        actions={<Link href="/mao-de-obra/novo" className="btn btn-red mr-4"><Plus size={16} />{t("new_worker")}</Link>} />
      <div className="grid grid-cols-3 min-[1700px]:grid-cols-6 gap-3">
        <Kpi compact icon={<Users size={38} />} value={num(workers.length)} label={t("wf_total")} delta="+2%" spark={[10, 11, 12, 12, 13, 14, 15, 16, 17, workers.length]} tone="white" />
        <Kpi compact icon={<HardHat size={38} />} value={num(workers.filter((w) => w.active).length)} label={t("wf_field")} delta="+1%" spark={[9, 10, 11, 11, 12, 13, 14, 15, 16, 17]} tone="white" />
        <Kpi compact icon={<ShieldCheck size={38} />} value={num(rows.filter((r) => r.state === "regular").length)} label={t("wf_doc_ok")} delta="+1%" spark={[6, 7, 7, 8, 8, 9, 9, 10, 10, 11]} tone="white" />
        <Kpi compact icon={<Clock size={38} />} value={num(cnt("expiring"))} label={t("wf_soon")} delta="+12%" up={false} spark={[3, 4, 3, 5, 6, 5, 7, 8, 7, cnt("expiring")]} />
        <Kpi compact icon={<TriangleAlert size={38} className="text-red" />} value={num(cnt("expired"))} label={t("wf_expired")} delta="+0%" up={false} spark={[1, 2, 2, 3, 2, 3, 3, 4, 3, cnt("expired")]} />
        <Kpi compact icon={<Ban size={38} className="text-red" />} value={num(blocked.length)} label={t("wf_blocked")} delta="+6%" spark={[1, 1, 2, 2, 2, 3, 2, 3, 3, blocked.length]} />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_400px] gap-4 mt-4">
        <Panel title={t("collaborators")} icon={<Users size={20} />} right={
          <form className="ml-auto flex gap-2" action="/mao-de-obra">
            <div className="relative"><Search size={15} className="absolute left-3 top-2.5 text-zinc-400" /><input name="q" defaultValue={term} placeholder={t("search_worker")} className="inp !py-1.5 pl-9 w-52 text-sm" /></div>
            <select name="st" defaultValue={st} className="inp !py-1.5 w-36 text-sm">
              <option value="">{t("all")}</option><option value="regular">{t("regular")}</option><option value="expiring">{t("expiring_soon")}</option><option value="expired">{t("expired")}</option>
            </select>
            <button className="btn btn-ghost !py-1.5">{t("filter")}</button>
          </form>}>
          <div className="max-h-[392px] overflow-auto scroll-y">
            <table className="tbl">
              <thead className="sticky top-0 bg-[#121215] z-10"><tr><th>{t("full_name")}</th><th>{t("id_no")}</th><th>{t("nationality")}</th><th>{t("job")}</th><th>{t("area")}</th><th className="hidden min-[1800px]:table-cell">{t("admission")}</th><th>{t("doc_status")}</th><th>{t("next_expiry")}</th><th></th></tr></thead>
              <tbody>
                {filtered.map((w) => (
                  <tr key={w.id}>
                    <td><Link href={`/mao-de-obra/${w.id}`} className="flex items-center gap-3 hover:text-red font-medium whitespace-nowrap"><Avatar name={w.name} size={34} />{w.name}</Link></td>
                    <td className="text-zinc-300 whitespace-nowrap">{w.code}</td>
                    <td><span className="flex items-center gap-2 whitespace-nowrap"><Flag c={w.nationality} />{w.nationality === "GY" ? t("guyana") : t("brazil")}</span></td>
                    <td className="max-w-[170px] leading-tight">{w.job}</td>
                    <td className="whitespace-nowrap">{w.area}</td>
                    <td className="whitespace-nowrap hidden min-[1800px]:table-cell">{c.date(w.admission)}</td>
                    <td>{badge(w.state, w.critical?.expires_on)}</td>
                    <td className="whitespace-nowrap">{w.critical ? c.date(w.critical.expires_on) : "—"}</td>
                    <td><Link href={`/mao-de-obra/${w.id}`} className="text-zinc-400 hover:text-white"><Ellipsis size={18} /></Link></td>
                  </tr>
                ))}
                {!filtered.length && <tr><td colSpan={9} className="text-center text-mut py-10">{t("empty")}</td></tr>}
              </tbody>
            </table>
          </div>
        </Panel>
        <div className="flex flex-col gap-4">
          <Panel title={t("expiry_center")} icon={<CalendarClock size={20} />} more={t("see_all")} href="/documentacao">
            <ul className="px-4 pb-3 space-y-2.5 text-[13.5px]">
              {center.map((d) => {
                const dd = daysUntil(d.expires_on);
                return (
                  <li key={d.id} className="flex items-center gap-3">
                    <span className={`w-2.5 h-2.5 rounded-full ${dd < 0 ? "bg-red" : dd <= 15 ? "bg-orange" : "bg-warn"}`} />
                    <span className="w-[118px] truncate">{d.worker}</span>
                    <span className="flex-1 min-w-0 text-zinc-300 truncate text-[12.5px]">{dl(d.type)}</span>
                    <span className="w-[74px] text-right text-[12.5px]">{c.date(d.expires_on)}</span>
                    <span className={`badge w-[70px] justify-center ${dd < 0 ? "b-bad" : dd <= 15 ? "b-orange" : "b-warn"}`}>{dd < 0 ? t("expired") : `${dd} ${t("days")}`}</span>
                  </li>
                );
              })}
            </ul>
          </Panel>
          <section className="rounded-xl border border-red/60 bg-gradient-to-br from-[#3a0a0f] to-[#16060a] p-4 flex-1">
            <div className="flex items-center gap-2.5 mb-3"><TriangleAlert size={22} className="text-red" /><h3 className="font-cond font-bold text-lg uppercase">{t("compliance_alerts")}</h3></div>
            <ul className="space-y-2 text-[13.5px]">
              {blocked.slice(0, 3).map((w) => <li key={w.id} className="flex gap-2.5"><span className="w-2.5 h-2.5 mt-1.5 rounded-full bg-red shrink-0" /><span><b>{w.name}</b> — {dl(w.critical?.type ?? "")} · {t("expired").toLowerCase()} {c.date(w.critical?.expires_on ?? "")}</span></li>)}
              {rows.filter((r) => r.state === "expiring").slice(0, 2).map((w) => <li key={w.id} className="flex gap-2.5"><span className="w-2.5 h-2.5 mt-1.5 rounded-full bg-orange shrink-0" /><span><b>{w.name}</b> — {dl(w.critical?.type ?? "")} · {daysUntil(w.critical!.expires_on)} {t("days")}</span></li>)}
              {pendingPtw.map((p) => <li key={p.code} className="flex gap-2.5"><span className="w-2.5 h-2.5 mt-1.5 rounded-full bg-blue shrink-0" /><span>{p.code} · {p.activity} — {t("ptw_pending").toLowerCase()}</span></li>)}
            </ul>
          </section>
        </div>
      </div>

      <div className="grid grid-cols-2 min-[1800px]:grid-cols-[1fr_1fr_1fr_1.45fr] gap-4 mt-4 [&>*]:min-w-0">
        <Panel title={t("by_front")} icon={<ChartColumn size={20} />}>
          <div className="flex items-center gap-5 px-5 pb-4"><Donut size={104} stroke={14} center={num(workers.length)} sub={t("total")} parts={areas.map(([, v], i) => ({ v, c: areaColors[i] }))} />
            <Legend items={areas.map(([a, v], i) => ({ c: areaColors[i], label: a, v: `${Math.round((v / workers.length) * 100)}%` }))} /></div>
        </Panel>
        <Panel title={t("docs_of_workers")} icon={<ChartPie size={20} />}>
          <div className="flex items-center gap-5 px-5 pb-4"><Donut size={104} stroke={14} center={`${Math.round((cnt("regular") / (docs.length || 1)) * 100)}%`} sub={t("regular")} parts={[{ v: cnt("regular"), c: "#16a34a" }, { v: cnt("expiring"), c: "#f5b301" }, { v: cnt("expired"), c: "#e11d2e" }]} />
            <Legend items={[{ c: "#16a34a", label: t("regular"), v: String(cnt("regular")) }, { c: "#f5b301", label: t("expiring_soon"), v: String(cnt("expiring")) }, { c: "#e11d2e", label: t("expired"), v: String(cnt("expired")) }]} /></div>
        </Panel>
        <Panel title={t("ptw_chart")} icon={<TrendingUp size={20} />} more={t("details")} href="/ptw">
          <div className="px-4 pb-2 max-w-[380px] mx-auto"><Bars data={months.map((m) => m.n)} labels={months.map((m) => monthName(m.m))} /></div>
        </Panel>
        <Panel title="PTW" icon={<ShieldAlert size={20} />} more={t("see_all")} href="/ptw">
          <div className="overflow-x-auto"><table className="tbl text-[13px] [&_td]:whitespace-nowrap"><thead><tr><th>{t("ptw_no")}</th><th>{t("activity")}</th><th>{t("status")}</th><th>{t("validity")}</th></tr></thead>
            <tbody>{ptws.map((p) => <tr key={p.code}><td>{p.code}</td><td>{p.activity}</td><td><span className={`badge ${ptwBadge[p.status]}`}>{t(`ptw_${p.status}` as any)}</span></td><td>{c.date(p.valid_until)}</td></tr>)}</tbody></table></div>
        </Panel>
      </div>
    </>
  );
}
