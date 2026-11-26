import { Settings, Users, Save } from "lucide-react";
import { ctx } from "@/lib/ctx";
import { q, setting } from "@/lib/db";
import { PageHead, Panel, Avatar } from "@/components/ui";
import { saveSettings } from "@/app/actions";
import { SubmitButton } from "@/components/submit";
import { canApprove } from "@/lib/auth";

export default async function SettingsPage() {
  const c = await ctx();
  const { t, session } = c;
  const s = Object.fromEntries((await q<{ key: string; value: string }>("select * from settings")).map((r) => [r.key, r.value]));
  const users = await q<{ id: number; name: string; email: string; role: string }>("select id,name,email,role from users order by id");
  const can = canApprove(session.role);
  return (
    <>
      <PageHead crumbs={[t("nav_settings")]} title={t("set_title")} sub={t("set_sub")} />
      <div className="grid grid-cols-2 gap-4 items-start">
        <Panel title={t("set_title")} icon={<Settings size={20} />}>
          <form action={saveSettings} className="px-5 pb-5 grid grid-cols-2 gap-3">
            <div className="col-span-2"><label className="lbl">{t("op_name")}</label><input name="op_name" defaultValue={s.op_name} className="inp" /></div>
            <div><label className="lbl">{t("location")}</label><input name="location" defaultValue={s.location} className="inp" /></div>
            <div><label className="lbl">{t("currency")}</label><select name="currency" defaultValue={s.currency} className="inp"><option value="BRL">Real (R$)</option><option value="GYD">Guyana Dollar (G$)</option><option value="USD">US Dollar (US$)</option></select></div>
            <div><label className="lbl">{t("gold_price")}</label><input name="gold_price" defaultValue={s.gold_price} className="inp" /></div>
            <div />
            <div><label className="lbl">{t("map_center")} · lat</label><input name="map_lat" defaultValue={s.map_lat} className="inp" /></div>
            <div><label className="lbl">{t("map_center")} · lng</label><input name="map_lng" defaultValue={s.map_lng} className="inp" /></div>
            <div className="col-span-2 flex justify-end">{can ? <SubmitButton className="btn btn-red"><Save size={16} />{t("save")}</SubmitButton> : <span className="text-sm text-mut">{t("r_owner")} / {t("r_manager")}</span>}</div>
          </form>
        </Panel>
        <Panel title={t("users")} icon={<Users size={20} />}>
          <table className="tbl"><thead><tr><th>{t("name")}</th><th>{t("email")}</th><th>{t("role")}</th></tr></thead>
            <tbody>{users.map((u) => <tr key={u.id}><td><div className="flex items-center gap-3"><Avatar name={u.name} size={30} />{u.name}</div></td><td className="text-zinc-300">{u.email}</td><td><span className="badge b-mut">{t(`r_${u.role}` as any)}</span></td></tr>)}</tbody></table>
          <p className="px-5 py-4 text-xs text-mut border-t border-line">{c.lang === "pt" ? "Senha de demonstração: demo123" : "Demo password: demo123"}</p>
        </Panel>
      </div>
    </>
  );
}
