"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Camera, Mic, Sparkles, Upload, Play, Square, Trash2, Send, LoaderCircle, Info, ImageIcon } from "lucide-react";
import { dict, type Lang } from "@/lib/i18n";
import { ProductArt } from "@/components/product-art";
import { createRequest } from "@/app/actions";
import { fmtMoney, type Product } from "../novo/catalog";

// Exemplos usados na prévia (a leitura real por IA entra na versão final)
const PHOTO_EXAMPLE = [
  { raw: "2 tanbor disel", sku: "DSL-200", qty: 2, conf: 98 },
  { raw: "3 manguera 3 polegada", sku: "MAN-3", qty: 3, conf: 95 },
  { raw: "1 balde oleo 15w40", sku: "OLE-1540", qty: 1, conf: 97 },
  { raw: "12 par luva", sku: "LUV-R", qty: 12, conf: 92 },
  { raw: "10 arros 5k", sku: "ARR-5", qty: 10, conf: 89 },
];
const AUDIO_EXAMPLE = [
  { raw: "dois tambor de diesel", sku: "DSL-200", qty: 2, conf: 97 },
  { raw: "três mangueira de três polegada", sku: "MAN-3", qty: 3, conf: 94 },
  { raw: "um balde de graxa", sku: "GRX-18", qty: 1, conf: 96 },
];
const TRANSCRIPT = "Preciso de dois tambor de diesel, três mangueira de três polegada e um balde de graxa pra frente central.";

type Line = { raw: string; product: Product; qty: number; conf: number };

export default function AiRequest({ mode, lang, currency, areas, products }: { mode: "photo" | "audio"; lang: Lang; currency: string; areas: { id: number; name: string }[]; products: Product[] }) {
  const t = dict[lang];
  const router = useRouter();
  const [stage, setStage] = useState<"idle" | "ready" | "working" | "done">("idle");
  const [img, setImg] = useState<string | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [area, setArea] = useState(areas[1]?.id ?? 1);
  const [busy, start] = useTransition();
  const [rec, setRec] = useState<MediaRecorder | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const money = (v: number) => fmtMoney(lang, currency, v);
  const name = (p: Product) => (lang === "pt" ? p.name_pt : p.name_en);

  useEffect(() => () => { if (img?.startsWith("blob:")) URL.revokeObjectURL(img); }, [img]);

  const run = () => {
    setStage("working");
    setTimeout(() => {
      const ex = mode === "photo" ? PHOTO_EXAMPLE : AUDIO_EXAMPLE;
      setLines(ex.map((e) => ({ raw: e.raw, qty: e.qty, conf: e.conf, product: products.find((p) => p.sku === e.sku)! })).filter((l) => l.product));
      setStage("done");
    }, mode === "photo" ? 2300 : 2600);
  };

  const startRec = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => { setAudioUrl(URL.createObjectURL(new Blob(chunks))); stream.getTracks().forEach((tr) => tr.stop()); setStage("ready"); };
      r.start(); setRec(r);
    } catch { loadExample(); }
  };
  const stopRec = () => { rec?.stop(); setRec(null); };
  const loadExample = () => { setImg(mode === "photo" ? "example" : null); setAudioUrl(mode === "audio" ? "example" : null); setStage("ready"); };
  const play = () => { setPlaying(true); setTimeout(() => setPlaying(false), 3000); };

  const total = lines.reduce((a, l) => a + l.qty * l.product.price, 0);
  const submit = () => start(async () => {
    const r = await createRequest({ items: lines.map((l) => ({ product_id: l.product.id, qty: l.qty, raw_text: l.raw })), source: mode, area_id: Number(area) });
    if ("id" in r && r.id) router.push(`/compras/${r.id}`);
  });

  return (
    <div className="grid grid-cols-[440px_1fr] gap-4 items-start">
      {/* Entrada: foto ou áudio */}
      <section className="panel p-5">
        <div className="flex items-center gap-2.5 mb-4">
          <span className="w-9 h-9 rounded-lg bg-red/15 text-red grid place-items-center">{mode === "photo" ? <Camera size={19} /> : <Mic size={19} />}</span>
          <h3 className="font-cond font-bold text-xl">{mode === "photo" ? t.photo_list : t.voice}</h3>
        </div>

        {mode === "photo" ? (
          <div className="relative h-[330px] rounded-xl overflow-hidden bg-gradient-to-br from-[#4a3b2e] to-[#2a2019] grid place-items-center">
            {img === "example" ? (
              <div className="w-[300px] h-[270px] -rotate-2 shadow-2xl px-6 py-3 text-[#1e3a8a] text-[25px] leading-[28px]" style={{ fontFamily: "Caveat, cursive", background: "repeating-linear-gradient(#fbf8ee 0 27px,#c9d6e8 27px 28px)" }}>
                <div className="underline">pedido frente central</div>
                {PHOTO_EXAMPLE.map((e) => <div key={e.raw}>{e.raw}</div>)}
                <div className="text-right text-[22px]">ze ribamar</div>
              </div>
            ) : img ? (
              <img src={img} alt="" className="max-h-full max-w-full object-contain" />
            ) : (
              <div className="text-center px-8">
                <ImageIcon size={42} className="mx-auto text-zinc-400" />
                <p className="text-zinc-300 mt-3 text-sm">{t.ai_sub}</p>
              </div>
            )}
            {stage === "working" && <><div className="absolute inset-0 bg-black/30" /><div className="scanline" /></>}
          </div>
        ) : (
          <div className="rounded-xl bg-[#0b0b0e] border border-line p-5">
            <div className="flex items-center gap-4">
              <button onClick={rec ? stopRec : audioUrl ? play : startRec} className={`w-14 h-14 rounded-full grid place-items-center shrink-0 ${rec ? "bg-red animate-pulse" : "bg-red"}`} aria-label="audio">
                {rec ? <Square size={20} fill="#fff" /> : audioUrl ? <Play size={22} fill="#fff" /> : <Mic size={24} />}
              </button>
              <div className="flex-1 flex items-center gap-[3px] h-14">
                {Array.from({ length: 42 }, (_, i) => {
                  const h = 8 + Math.abs(Math.sin(i * 1.7) * 26 + Math.cos(i * 0.6) * 10);
                  return <span key={i} className={`w-[3px] rounded-full ${audioUrl || rec ? (playing || rec ? "bg-red animate-pulse" : "bg-zinc-200") : "bg-zinc-700"}`} style={{ height: h, animationDelay: `${i * 40}ms` }} />;
                })}
              </div>
              <span className="text-sm text-mut w-9">{audioUrl ? "0:09" : rec ? "●" : "0:00"}</span>
            </div>
            {(stage === "working" || stage === "done") && (
              <div className="mt-4 text-[14px] text-zinc-200 italic border-l-2 border-red pl-3">
                <div className="not-italic text-xs text-mut font-semibold mb-1">{t.transcript}</div>
                {stage === "working" ? <span className="text-mut">{t.listening}</span> : `“${TRANSCRIPT}”`}
              </div>
            )}
            {audioUrl && audioUrl !== "example" && <audio src={audioUrl} controls className="w-full mt-4" />}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 mt-4">
          {mode === "photo" ? (
            <>
              <input ref={file} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setImg(URL.createObjectURL(f)); setStage("ready"); setLines([]); } }} />
              <button onClick={() => file.current?.click()} className="btn btn-ghost"><Upload size={16} />{t.upload_photo}</button>
            </>
          ) : (
            <button onClick={rec ? stopRec : startRec} className="btn btn-ghost"><Mic size={16} />{t.record_audio}</button>
          )}
          <button onClick={() => { loadExample(); setLines([]); }} className="btn btn-ghost">{t.use_example}</button>
        </div>
        <button onClick={run} disabled={stage === "idle" || stage === "working"} className="btn btn-red w-full mt-2 !py-3">
          {stage === "working" ? <LoaderCircle size={18} className="animate-spin" /> : <Sparkles size={18} />}{stage === "working" ? (mode === "photo" ? t.reading : t.listening) : t.read_ai}
        </button>
        <p className="flex gap-2 text-[12px] text-mut mt-3"><Info size={14} className="shrink-0 mt-0.5" />{t.ai_demo_note}</p>
      </section>

      {/* Resultado */}
      <section className="panel p-5 min-h-[520px] flex flex-col">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#ff2d3f] to-[#a3101b] grid place-items-center"><Sparkles size={20} /></span>
          <div><h3 className="font-cond font-bold text-xl">{t.ai_found}</h3><p className="text-sm text-mut">{t.ai_found_sub}</p></div>
          {stage === "done" && <span className="ml-auto badge b-ok">{lines.length}/{lines.length} ✓</span>}
        </div>

        {stage !== "done" ? (
          <div className="flex-1 grid place-items-center text-center text-mut">
            {stage === "working" ? (
              <div><LoaderCircle size={36} className="animate-spin mx-auto text-red" /><p className="mt-3">{mode === "photo" ? t.reading : t.listening}</p></div>
            ) : (
              <div className="max-w-sm"><Sparkles size={34} className="mx-auto text-zinc-600" /><p className="mt-3">{mode === "photo" ? t.upload_photo : t.record_audio} → {t.read_ai}</p></div>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-3 my-5">
              {[[lang === "pt" ? "Tempo de leitura" : "Read time", mode === "photo" ? "2,3 s" : "2,6 s"], [t.confidence, `${Math.round(lines.reduce((a, l) => a + l.conf, 0) / (lines.length || 1))}%`], [t.est_total, money(total)]].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-black/40 border border-line px-4 py-3"><div className="text-xs text-mut font-semibold">{k}</div><div className="font-cond font-bold text-2xl mt-1">{v}</div></div>
              ))}
            </div>
            <table className="tbl">
              <thead><tr><th>{mode === "photo" ? t.written : t.transcript}</th><th>{t.catalog_item}</th><th className="r">{t.qty}</th><th className="w-40">{t.confidence}</th><th>{t.stock}</th><th className="r">{t.total}</th><th></th></tr></thead>
              <tbody>{lines.map((l, i) => (
                <tr key={i}>
                  <td className="text-[#93b4ff] text-[20px] whitespace-nowrap" style={{ fontFamily: mode === "photo" ? "Caveat, cursive" : undefined, fontSize: mode === "photo" ? 21 : 14 }}>{l.raw}</td>
                  <td><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-lg bg-zinc-200 grid place-items-center"><ProductArt art={l.product.art} size={32} /></div><span className="font-medium">{name(l.product)}</span></div></td>
                  <td className="r"><input value={l.qty} onChange={(e) => setLines((ls) => ls.map((x, j) => (j === i ? { ...x, qty: Number(e.target.value.replace(/\D/g, "")) || 0 } : x)))} className="inp !w-16 !py-1 text-center font-bold" inputMode="numeric" /></td>
                  <td><div className="flex items-center gap-2"><div className="flex-1 h-1.5 rounded-full bg-zinc-800"><div className="h-full rounded-full bg-ok" style={{ width: `${l.conf}%` }} /></div><span className="text-xs font-semibold">{l.conf}%</span></div></td>
                  <td>{l.product.stock <= l.product.min_stock ? <span className="badge b-warn">{t.low}</span> : <span className="badge b-mut">OK</span>}</td>
                  <td className="r font-semibold whitespace-nowrap">{money(l.qty * l.product.price)}</td>
                  <td><button onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} className="text-zinc-500 hover:text-red" aria-label={t.remove}><Trash2 size={15} /></button></td>
                </tr>
              ))}</tbody>
            </table>
            <div className="flex-1" />
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-red/40 bg-gradient-to-r from-[#2a0a0e] to-[#16070a] p-4">
              <div className="flex-1"><div className="font-semibold">{lang === "pt" ? "Revisão do responsável" : "Supervisor review"}</div><div className="text-sm text-zinc-300">{lang === "pt" ? "Confira os itens. Toda alteração fica registrada na auditoria." : "Check the items. Every change is logged in the audit trail."}</div></div>
              <select value={area} onChange={(e) => setArea(Number(e.target.value))} className="inp !w-44">{areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
              <button onClick={submit} disabled={busy || !lines.length} className="btn btn-red !py-3">{busy ? <LoaderCircle size={17} className="animate-spin" /> : <Send size={17} />}{t.create_request} · {money(total)}</button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
