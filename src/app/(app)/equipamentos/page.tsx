import { Construction, Wrench, Plus, MapPin, Gauge } from "lucide-react";
import { ctx } from "@/lib/ctx";
import { q, setting } from "@/lib/db";
import { PageHead, Kpi, Panel, Bar } from "@/components/ui";
import OpsMap, { type MapEq } from "@/components/ops-map";
import { mapLabels } from "@/components/labels";
import { setEquipmentStatus, addEquipment } from "@/app/actions";
import { SubmitButton } from "@/components/submit";
import StatusSelect from "./status-select";

export default async function Equipment() {
  const c = await ctx();
  const { t, num, lang } = c;
  const eq = await q<MapEq & { hours: number; next_service_h: number; area_id: number }>("select e.id,e.code,e.name,e.type,e.status,e.lat,e.lng,e.fuel_pct fuel,e.rate_th rate,e.speed_kmh speed,e.hours,e.next_service_h,a.name area from equipment e left join areas a on a.id=e.area_id order by e.code");
  const areas = await q<{ id: number; name: string }>("select id,name from areas order by id");
  const center: [number, number] = [Number(await setting("map_lat")), Number(await setting("map_lng"))];
  const st = (s: string) => eq.filter((e) => e.status === s).length;
  const dueSoon = eq.filter((e) => e.next_service_h - (e.hours % e.next_service_h) < 120);
  const cls: Record<string, string> = { operating: "b-ok", maintenance: "b-warn", unavailable: "b-bad", available: "b-mut" };
  const types = ["excavator", "truck", "loader", "pickup", "pump", "generator"];
  return (
    <>
      <PageHead crumbs={[t("nav_equipment")]} title={t("eq_page_title")} sub={t("eq_page_sub")} />
      <div className="grid grid-cols-4 gap-4">
        <Kpi icon={<Construction size={38} className="text-ok" />} value={num(st("operating"))} label={t("eq_operating")} tone="white" />
        <Kpi icon={<Wrench size={38} className="text-warn" />} value={num(st("maintenance"))} label={t("eq_maintenance")} tone="white" />
        <Kpi icon={<Construction size={38} className="text-red" />} value={num(st("unavailable"))} label={t("eq_unavailable")} />
        <Kpi icon={<Gauge size={38} />} value={num(dueSoon.length)} label={`${t("next_service")} < 120 h`} tone="white" />
      </div>
      <div className="grid grid-cols-[1fr_380px] gap-4 mt-4">
        <Panel title={t("map_title")} icon={<MapPin size={20} />}><OpsMap center={center} items={eq} labels={mapLabels(lang)} height={360} /></Panel>
        <Panel title={t("new_equipment")} icon={<Plus size={20} />}>
          <form action={addEquipment} className="px-5 pb-5 space-y-3">
            <div className="grid grid-cols-2 gap-2"><div><label className="lbl">{t("code")}</label><input name="code" required className="inp" placeholder="EQ-0070" /></div>
              <div><label className="lbl">{t("type")}</label><select name="type" className="inp">{types.map((x) => <option key={x} value={x}>{t(`t_${x}` as any)}</option>)}</select></div></div>
            <div><label className="lbl">{t("name")}</label><input name="name" required className="inp" placeholder="Escavadeira CAT 320D" /></div>
            <div><label className="lbl">{t("area")}</label><select name="area_id" className="inp">{areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
            <SubmitButton className="btn btn-red w-full"><Plus size={16} />{t("save")}</SubmitButton>
          </form>
        </Panel>
      </div>
      <Panel className="mt-4" title={t("eq_title")} icon={<Construction size={20} />}>
        <table className="tbl">
          <thead><tr><th>{t("code")}</th><th>{t("name")}</th><th>{t("type")}</th><th>{t("area")}</th><th className="w-40">{t("fuel")}</th><th className="r">{t("hours")}</th><th className="w-44">{t("next_service")}</th><th>{t("status")}</th><th>{t("change_status")}</th></tr></thead>
          <tbody>{eq.map((e) => {
            const left = e.next_service_h - (e.hours % e.next_service_h);
            return (
              <tr key={e.id}>
                <td className="font-semibold">{e.code}</td><td>{e.name}</td><td>{t(`t_${e.type}` as any)}</td><td>{e.area}</td>
                <td><div className="flex items-center gap-2"><div className="flex-1"><Bar pct={e.fuel} color={e.fuel < 35 ? "#e11d2e" : "#22c55e"} /></div><span className="text-xs w-9">{e.fuel}%</span></div></td>
                <td className="r">{num(e.hours)} h</td>
                <td><span className={left < 120 ? "text-warn font-semibold" : "text-zinc-300"}>{lang === "pt" ? "em" : "in"} {num(left)} h</span></td>
                <td><span className={`badge ${cls[e.status]}`}>{t(`eq_${e.status}` as any)}</span></td>
                <td><StatusSelect id={e.id} value={e.status} options={["operating", "maintenance", "unavailable", "available"].map((s) => [s, t(`eq_${s}` as any)])} action={setEquipmentStatus} /></td>
              </tr>);
          })}</tbody>
        </table>
      </Panel>
    </>
  );
}
