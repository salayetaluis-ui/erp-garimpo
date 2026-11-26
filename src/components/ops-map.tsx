"use client";
import { useEffect, useRef, useState } from "react";
import type * as Leaflet from "leaflet";

export type MapEq = { id: number; code: string; name: string; type: string; status: string; lat: number; lng: number; area: string; rate: number; fuel: number; speed: number };
type Labels = Record<string, string>;

const COLORS: Record<string, string> = { operating: "#22c55e", maintenance: "#f5b301", unavailable: "#e11d2e", available: "#a1a1aa" };
const GLYPH: Record<string, string> = {
  excavator: '<path d="M3 17h10v3H3zM5 17l2-5h5l1 5M12 12l4-6 4 3-2 4" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>',
  truck: '<path d="M2 7h11v8H2zM13 10h4l3 3v2h-7" fill="none" stroke="#111" stroke-width="2" stroke-linejoin="round"/><circle cx="6" cy="17" r="2" fill="#111"/><circle cx="16" cy="17" r="2" fill="#111"/>',
  ok: '<path d="M5 12l5 5 9-10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
};

function pinSvg(color: string, glyph: string, selected: boolean) {
  const s = selected ? 1.18 : 1;
  return `<svg width="${40 * s}" height="${50 * s}" viewBox="0 0 40 50" style="filter:drop-shadow(0 6px 6px rgba(0,0,0,.6))"><path d="M20 49C8 33 2 26 2 18a18 18 0 0136 0c0 8-6 15-18 31z" fill="${color}" stroke="#fff" stroke-width="2.5"/><g transform="translate(8 6)">${glyph}</g></svg>`;
}

export default function OpsMap({ center, items, labels, height = 370, geofence = false, selectedId, onSelect, detailsHref = "/equipamentos" }: {
  center: [number, number]; items: MapEq[]; labels: Labels; height?: number | string; geofence?: boolean; selectedId?: number; onSelect?: (id: number) => void; detailsHref?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);
  const layers = useRef<{ sat?: Leaflet.TileLayer; dark?: Leaflet.TileLayer; pins?: Leaflet.LayerGroup }>({});
  const LRef = useRef<typeof Leaflet | null>(null);
  const [mode, setMode] = useState<"sat" | "map">("sat");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let dead = false;
    import("leaflet").then((L) => {
      if (dead || !box.current || mapRef.current) return;
      LRef.current = L;
      const m = L.map(box.current, { zoomControl: false, attributionControl: true }).setView(center, 15);
      L.control.zoom({ position: "bottomleft" }).addTo(m);
      layers.current.sat = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Esri" });
      layers.current.dark = L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", { maxZoom: 19, attribution: "© OpenStreetMap © CARTO" });
      layers.current.sat.addTo(m);
      if (geofence) L.rectangle([[center[0] - 0.019, center[1] - 0.02], [center[0] + 0.019, center[1] + 0.022]], { color: "#3b82f6", weight: 2, dashArray: "8 6", fillOpacity: 0.04 }).addTo(m);
      layers.current.pins = L.layerGroup().addTo(m);
      mapRef.current = m;
      setReady(true);
    });
    return () => { dead = true; mapRef.current?.remove(); mapRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const m = mapRef.current, L = LRef.current;
    if (!m || !L) return;
    if (mode === "sat") { layers.current.dark?.remove(); layers.current.sat?.addTo(m); }
    else { layers.current.sat?.remove(); layers.current.dark?.addTo(m); }
  }, [mode, ready]);

  useEffect(() => {
    const m = mapRef.current, L = LRef.current, g = layers.current.pins;
    if (!m || !L || !g) return;
    g.clearLayers();
    for (const it of items) {
      const glyph = it.status === "operating" && it.type !== "excavator" && it.type !== "truck" ? GLYPH.ok : it.type === "truck" || it.type === "pickup" ? GLYPH.truck : GLYPH.excavator;
      const color = COLORS[it.status] ?? "#a1a1aa";
      const sel = it.id === selectedId;
      const icon = L.divIcon({ html: pinSvg(color, glyph, sel), className: "", iconSize: [40, 50], iconAnchor: [20, 49], popupAnchor: [0, -46] });
      const img = it.type === "excavator" ? `<img src="/img/eq-excavator.jpg" style="width:84px;height:80px;object-fit:cover;border-radius:8px"/>` : "";
      const badge = `<span style="background:${color};color:${it.status === "maintenance" ? "#1c1400" : "#fff"};padding:1px 8px;border-radius:5px;font-size:12px;font-weight:700">${labels["eq_" + it.status]}</span>`;
      const html = `<div style="display:flex;gap:10px;font-family:Barlow,sans-serif;color:#111;min-width:240px">${img}<div><div style="font-weight:700;font-size:15px">${it.name}</div><div style="color:#555;font-size:12px;margin:1px 0 4px">${it.code}</div>${badge}<div style="font-size:12.5px;margin-top:6px">📍 ${labels.location}: ${it.area}</div><div style="font-size:12.5px">⛽ ${labels.fuel}: ${it.fuel}%${it.rate ? ` · ${labels.production_rate}: ${it.rate} t/h` : ""}${it.speed ? ` · ${it.speed} km/h` : ""}</div><a href="${detailsHref}" style="display:inline-block;margin-top:7px;background:#111;color:#fff;padding:3px 12px;border-radius:7px;font-size:12px;font-weight:600;text-decoration:none">${labels.details} →</a></div></div>`;
      const mk = L.marker([it.lat, it.lng], { icon, zIndexOffset: sel ? 1000 : 0 }).bindPopup(html, { closeButton: false });
      mk.on("click", () => onSelect?.(it.id));
      mk.addTo(g);
      if (sel) mk.openPopup();
    }
  }, [items, ready, selectedId, labels, onSelect, detailsHref]);

  return (
    <div className="relative rounded-b-xl overflow-hidden" style={{ height }}>
      <div ref={box} className="absolute inset-0" />
      <div className="absolute top-3 left-3 z-[500] flex bg-black/70 backdrop-blur rounded-full p-1 text-[13px] font-semibold">
        <button onClick={() => setMode("map")} className={`px-4 py-1 rounded-full ${mode === "map" ? "bg-red text-white" : "text-zinc-200"}`}>{labels.map}</button>
        <button onClick={() => setMode("sat")} className={`px-4 py-1 rounded-full ${mode === "sat" ? "bg-red text-white" : "text-zinc-200"}`}>{labels.satellite}</button>
      </div>
    </div>
  );
}
