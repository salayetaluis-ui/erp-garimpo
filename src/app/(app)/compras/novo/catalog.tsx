"use client";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, Check, Send, Minus, Plus, Trash2, LoaderCircle, ShoppingCart } from "lucide-react";
import { dict, type Lang } from "@/lib/i18n";
import { ProductArt } from "@/components/product-art";
import { createRequest } from "@/app/actions";

export type Product = { id: number; sku: string; name_pt: string; name_en: string; unit_pt: string; unit_en: string; category: string; price: number; stock: number; min_stock: number; art: string };

export const fmtMoney = (lang: Lang, currency: string, v: number, d = 2) =>
  `${currency === "GYD" ? "G$" : currency === "USD" ? "US$" : "R$"} ${v.toLocaleString(lang === "pt" ? "pt-BR" : "en-US", { minimumFractionDigits: d, maximumFractionDigits: d })}`;

const CATS = ["all", "fuel", "lubricant", "parts", "food", "ppe", "camp"] as const;

export default function Catalog({ products, areas, lang, currency, requester }: { products: Product[]; areas: { id: number; name: string }[]; lang: Lang; currency: string; requester: string }) {
  const t = dict[lang];
  const router = useRouter();
  const [cat, setCat] = useState<(typeof CATS)[number]>("all");
  const [term, setTerm] = useState("");
  const [cart, setCart] = useState<Record<number, number>>({});
  const [area, setArea] = useState(areas[1]?.id ?? areas[0]?.id);
  const [notes, setNotes] = useState("");
  const [busy, start] = useTransition();
  const [msg, setMsg] = useState("");
  const name = (p: Product) => (lang === "pt" ? p.name_pt : p.name_en);
  const unit = (p: Product) => (lang === "pt" ? p.unit_pt : p.unit_en);
  const money = (v: number, d = 2) => fmtMoney(lang, currency, v, d);
  const catLabel = (c: string) => (t as any)[`c_${c}`];

  const list = useMemo(() => products.filter((p) => (cat === "all" || p.category === cat) && (!term || `${p.name_pt} ${p.name_en} ${p.sku}`.toLowerCase().includes(term.toLowerCase()))), [products, cat, term]);
  const lines = products.filter((p) => cart[p.id] > 0);
  const total = lines.reduce((a, p) => a + p.price * cart[p.id], 0);
  const units = lines.reduce((a, p) => a + cart[p.id], 0);
  const set = (id: number, v: number) => setCart((c) => ({ ...c, [id]: Math.max(0, v) }));

  const submit = () =>
    start(async () => {
      const r = await createRequest({ items: lines.map((p) => ({ product_id: p.id, qty: cart[p.id] })), source: "catalog", area_id: Number(area), notes });
      if ("id" in r && r.id) { setMsg(`${r.code} · ${t.created_ok}`); router.push(`/compras/${r.id}`); }
    });

  return (
    <div className="grid grid-cols-[1fr_360px] gap-4 items-start">
      <div className="min-w-0">
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          {CATS.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`px-4 py-1.5 rounded-full text-[13.5px] font-semibold border ${cat === c ? "bg-red border-red text-white" : "border-line text-zinc-300 hover:text-white bg-panel"}`}>{catLabel(c)}</button>
          ))}
          <div className="flex-1" />
          <div className="relative"><Search size={15} className="absolute left-3 top-2.5 text-zinc-400" /><input value={term} onChange={(e) => setTerm(e.target.value)} placeholder={t.search_product} className="inp !py-1.5 pl-9 w-56" /></div>
        </div>
        <div className="grid grid-cols-3 xl:grid-cols-4 gap-3">
          {list.map((p) => {
            const q = cart[p.id] ?? 0;
            const low = p.stock <= p.min_stock;
            return (
              <div key={p.id} className={`panel p-2.5 transition ${q ? "!border-red shadow-[0_10px_28px_-14px_rgba(225,29,46,.9)]" : ""}`}>
                <button onClick={() => set(p.id, q + 1)} className="relative w-full h-[104px] rounded-lg grid place-items-center bg-gradient-to-b from-zinc-100 to-zinc-300" aria-label={`${t.add} ${name(p)}`}>
                  <ProductArt art={p.art} size={88} />
                  {q > 0 && <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-red grid place-items-center"><Check size={14} strokeWidth={3} /></span>}
                  {p.stock <= 0 ? <span className="absolute left-2 top-2 badge b-bad">{t.out}</span> : low && <span className="absolute left-2 top-2 badge b-warn">{t.stock} {t.low.toLowerCase()}</span>}
                </button>
                <div className="font-semibold text-[14px] mt-2.5 truncate">{name(p)}</div>
                <div className="text-[12px] text-mut">{unit(p)} · {t.stock}: {p.stock}</div>
                <div className="flex items-center justify-between mt-2.5">
                  <b className="font-cond text-[17px]">{money(p.price)}</b>
                  {q > 0 ? (
                    <div className="flex items-center bg-black rounded-lg border border-line">
                      <button onClick={() => set(p.id, q - 1)} className="w-8 h-8 grid place-items-center text-zinc-300" aria-label="-"><Minus size={14} /></button>
                      <input value={q} onChange={(e) => set(p.id, Number(e.target.value.replace(/\D/g, "")) || 0)} className="w-8 text-center bg-transparent font-bold outline-none" inputMode="numeric" />
                      <button onClick={() => set(p.id, q + 1)} className="w-8 h-8 grid place-items-center text-red" aria-label="+"><Plus size={14} /></button>
                    </div>
                  ) : (
                    <button onClick={() => set(p.id, 1)} className="w-9 h-9 rounded-lg border border-line grid place-items-center hover:border-red hover:text-red" aria-label={t.add}><Plus size={16} /></button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <aside className="panel p-5 sticky top-4">
        <div className="flex items-center gap-2"><ShoppingCart size={20} className="text-red" /><h3 className="font-cond font-bold text-xl">{t.request}</h3><span className="ml-auto badge b-mut">{requester}</span></div>
        <label className="lbl mt-4">{t.requested_for}</label>
        <select value={area} onChange={(e) => setArea(Number(e.target.value))} className="inp">{areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
        <div className="mt-3 max-h-[300px] scroll-y -mx-1 px-1">
          {!lines.length && <p className="text-mut text-sm py-8 text-center">{t.cart_empty}</p>}
          {lines.map((p) => (
            <div key={p.id} className="flex items-center gap-3 py-2.5 border-b border-line">
              <div className="w-11 h-11 rounded-lg bg-zinc-200 grid place-items-center shrink-0"><ProductArt art={p.art} size={36} /></div>
              <div className="flex-1 min-w-0"><div className="text-[13.5px] font-semibold truncate">{name(p)}</div><div className="text-xs text-mut">{cart[p.id]} × {money(p.price)}</div></div>
              <div className="text-[13.5px] font-semibold whitespace-nowrap">{money(p.price * cart[p.id])}</div>
              <button onClick={() => set(p.id, 0)} className="text-zinc-500 hover:text-red" aria-label={t.remove}><Trash2 size={15} /></button>
            </div>
          ))}
        </div>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t.notes} rows={2} className="inp mt-3 text-sm resize-none" />
        <div className="flex justify-between text-xs text-mut mt-3"><span>{lines.length} {t.items} · {units} {t.units}</span></div>
        <div className="flex justify-between items-baseline mt-1 mb-4"><span className="text-zinc-300 font-semibold">{t.est_total}</span><b className="font-cond text-[28px]">{money(total)}</b></div>
        <button onClick={submit} disabled={!lines.length || busy} className="btn btn-red w-full !py-3 text-base">{busy ? <LoaderCircle className="animate-spin" size={18} /> : <Send size={17} />}{t.send_approval}</button>
        <p className="text-[12px] text-mut text-center mt-2">{msg || t.owner_approves}</p>
      </aside>
    </div>
  );
}
