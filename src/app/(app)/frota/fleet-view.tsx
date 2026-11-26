"use client";
import { useState } from "react";
import { Truck, TriangleAlert, Fuel, Navigation } from "lucide-react";
import OpsMap, { type MapEq } from "@/components/ops-map";

export default function FleetView({ center, items, labels, out, title, alertText, updated }: { center: [number, number]; items: MapEq[]; labels: Record<string, string>; out: number[]; title: string; alertText: string; updated: string }) {
  const [sel, setSel] = useState<number | undefined>(out[0]);
  const color: Record<string, string> = { operating: "b-ok", maintenance: "b-warn", unavailable: "b-bad", available: "b-mut" };
  return (
    <div className="grid grid-cols-[1fr_400px] gap-4 mt-4">
      <section className="panel overflow-hidden relative">
        <OpsMap center={center} items={items} labels={labels} height={560} geofence selectedId={sel} onSelect={setSel} detailsHref="/equipamentos" />
        {out.length > 0 && (
          <div className="absolute left-4 bottom-4 z-[500] panel !bg-[#1a0709] !border-red/60 px-4 py-3 flex gap-3 max-w-sm">
            <TriangleAlert className="text-red shrink-0" size={22} />
            <div className="text-sm"><b className="text-red">{alertText}</b><div className="text-zinc-300 mt-0.5">{items.filter((i) => out.includes(i.id)).map((i) => `${i.code} · ${i.speed} km/h`).join(" · ")}</div></div>
          </div>
        )}
      </section>
      <section className="panel flex flex-col">
        <div className="panel-h"><span className="text-red"><Truck size={20} /></span><h3>{title}</h3><span className="ml-auto text-xs text-mut">{updated}</span></div>
        <div className="px-3 pb-3 space-y-1 scroll-y max-h-[500px]">
          {items.map((v) => (
            <button key={v.id} onClick={() => setSel(v.id)} className={`w-full text-left flex items-center gap-3 p-2.5 rounded-lg border ${sel === v.id ? "border-red bg-red/10" : "border-transparent hover:bg-white/5"}`}>
              <span className={`w-10 h-10 rounded-lg grid place-items-center shrink-0 ${out.includes(v.id) ? "bg-red/20 text-red" : "bg-zinc-800"}`}><Truck size={18} /></span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2"><b className="whitespace-nowrap">{v.code}</b><span className="text-xs text-mut truncate">{v.name}</span></div>
                <div className="text-xs text-zinc-400 mt-0.5 flex items-center gap-3"><span className="flex items-center gap-1"><Navigation size={12} />{v.speed} km/h</span><span className="flex items-center gap-1"><Fuel size={12} />{v.fuel}%</span><span className="truncate">{v.area}</span></div>
              </div>
              {out.includes(v.id) ? <span className="badge b-bad">{labels.out}</span> : <span className={`badge ${color[v.status]}`}>{labels["eq_" + v.status]}</span>}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
