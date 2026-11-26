import Link from "next/link";
import { ArrowLeft, UserPlus } from "lucide-react";
import { ctx, today } from "@/lib/ctx";
import { q } from "@/lib/db";
import { PageHead } from "@/components/ui";
import { addWorker } from "@/app/actions";
import { SubmitButton } from "@/components/submit";

export default async function NewWorker() {
  const { t } = await ctx();
  const areas = await q<{ id: number; name: string }>("select id,name from areas order by id");
  return (
    <>
      <PageHead crumbs={[t("nav_workforce"), t("new_worker")]} title={t("new_worker")} sub={t("wf_sub")}
        actions={<Link href="/mao-de-obra" className="btn btn-ghost mr-4"><ArrowLeft size={16} />{t("back")}</Link>} />
      <form action={addWorker} className="panel p-6 max-w-3xl grid grid-cols-2 gap-4">
        <div className="col-span-2"><label className="lbl">{t("full_name")}</label><input name="name" required className="inp" /></div>
        <div><label className="lbl">{t("nationality")}</label><select name="nationality" className="inp"><option value="BR">{t("brazil")}</option><option value="GY">{t("guyana")}</option></select></div>
        <div><label className="lbl">{t("job")}</label><input name="job" required className="inp" /></div>
        <div><label className="lbl">{t("area")}</label><select name="area_id" className="inp">{areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
        <div><label className="lbl">{t("admission")}</label><input name="admission" type="date" defaultValue={today()} className="inp" /></div>
        <div><label className="lbl">{t("pay_scheme")}</label><select name="pay_scheme" className="inp"><option value="daily">{t("pay_daily")}</option><option value="percent">{t("pay_percent")}</option><option value="monthly">{t("pay_monthly")}</option></select></div>
        <div><label className="lbl">{t("pay_value")}</label><input name="pay_value" inputMode="decimal" required className="inp" /></div>
        <div className="col-span-2"><label className="lbl">{t("phone")} (WhatsApp)</label><input name="phone" className="inp" placeholder="+55 92 9…" /></div>
        <div className="col-span-2 flex justify-end"><SubmitButton className="btn btn-red"><UserPlus size={16} />{t("save")}</SubmitButton></div>
      </form>
    </>
  );
}
