import { Truck, Navigation, TriangleAlert, Fuel } from "lucide-react";
import { ctx } from "@/lib/ctx";
import { q, setting } from "@/lib/db";
import { PageHead, Kpi } from "@/components/ui";
import type { MapEq } from "@/components/ops-map";
import { mapLabels } from "@/components/labels";
import FleetView from "./fleet-view";

export default async function Fleet() {
  const c = await ctx();
  const { t, num, lang } = c;
  const center: [number, number] = [Number(await setting("map_lat")), Number(await setting("map_lng"))];
  const items = await q<MapEq>("select e.id,e.code,e.name,e.type,e.status,e.lat,e.lng,e.fuel_pct fuel,e.rate_th rate,e.speed_kmh speed,a.name area from equipment e left join areas a on a.id=e.area_id where e.type in ('truck','pickup','loader') order by e.code");
  const out = items.filter((i) => Math.abs(i.lat - center[0]) > 0.019 || i.lng - center[1] > 0.022 || i.lng - center[1] < -0.02).map((i) => i.id);
  const moving = items.filter((i) => i.speed > 0).length;
  const avgFuel = Math.round(items.reduce((a, i) => a + i.fuel, 0) / (items.length || 1));
  return (
    <>
      <PageHead crumbs={[t("nav_fleet")]} title={t("fleet_title")} sub={t("fleet_sub")} />
      <div className="grid grid-cols-4 gap-4">
        <Kpi icon={<Truck size={38} />} value={num(items.length)} label={t("nav_fleet")} tone="white" />
        <Kpi icon={<Navigation size={38} className="text-ok" />} value={num(moving)} label={lang === "pt" ? "Em movimento" : "Moving"} tone="white" />
        <Kpi icon={<TriangleAlert size={38} className="text-red" />} value={num(out.length)} label={t("out_of_area")} />
        <Kpi icon={<Fuel size={38} className="text-warn" />} value={`${avgFuel}%`} label={`${t("fuel")} (${lang === "pt" ? "média" : "avg"})`} tone="white" />
      </div>
      <FleetView center={center} items={items} out={out} labels={{ ...mapLabels(lang), out: t("out_of_area") }} title={t("nav_fleet")} alertText={lang === "pt" ? "Veículo fora da área autorizada · dono avisado no WhatsApp" : "Vehicle outside authorized area · owner alerted on WhatsApp"} updated={c.time(new Date().toISOString().slice(0, 19))} />
      <p className="text-xs text-mut mt-3">{lang === "pt" ? "Prévia: posições de exemplo. Na versão final, os rastreadores GPS dos veículos atualizam o mapa automaticamente." : "Preview: sample positions. In the final version, vehicle GPS trackers update the map automatically."}</p>
    </>
  );
}
