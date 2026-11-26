import Link from "next/link";
import { MessageCircle, Mic, Camera, Check, BarChart3, Truck, Receipt, Info, Send } from "lucide-react";
import { ctx } from "@/lib/ctx";
import { q } from "@/lib/db";
import { PageHead, Panel } from "@/components/ui";
import { simulateWhatsapp, sendDailySummary } from "@/app/actions";
import { SubmitButton } from "@/components/submit";

export default async function WhatsApp() {
  const c = await ctx();
  const { t, lang } = c;
  const msgs = await q<{ id: number; ts: string; contact: string; direction: string; body: string; kind: string }>("select * from messages order by id desc limit 30");
  const thread = [...msgs].reverse();
  const L = (pt: string, en: string) => (lang === "pt" ? pt : en);
  const feats = [
    [Mic, L("Pedidos por áudio e foto", "Voice & photo requests"), L("O funcionário manda áudio ou foto e o pedido entra no sistema.", "Staff send a voice note or photo and the request lands in the system.")],
    [Check, L("Aprovação em um toque", "One-tap approval"), L("O dono aprova ou recusa compras direto do celular.", "The owner approves or rejects purchases from the phone.")],
    [BarChart3, L("Resumo diário automático", "Automatic daily summary"), L("Produção, ouro, diesel e alertas todo dia às 18h.", "Production, gold, diesel and alerts every day at 6 pm.")],
    [Truck, L("Alertas de frota e estoque", "Fleet & stock alerts"), L("Veículo fora da geocerca, máquina parada, estoque baixo.", "Vehicle outside geofence, idle machine, low stock.")],
    [Receipt, L("Extrato do funcionário", "Staff statement"), L("Cada colaborador recebe saldo, vales e acerto.", "Each worker receives balance, advances and payout.")],
  ] as const;
  return (
    <>
      <PageHead crumbs={[t("nav_whatsapp")]} title={t("wa_title")} sub={t("wa_sub")} actions={
        <div className="flex gap-2 mr-4">
          <form action={sendDailySummary}><SubmitButton className="btn btn-ghost"><BarChart3 size={16} />{t("wa_send_summary")}</SubmitButton></form>
          <form action={simulateWhatsapp}><SubmitButton className="btn btn-red"><Mic size={16} />{t("wa_simulate")}</SubmitButton></form>
        </div>} />
      <div className="grid grid-cols-[400px_1fr] gap-5">
        <div className="mx-auto w-[380px] h-[700px] rounded-[44px] bg-black border-[10px] border-[#1d1d22] shadow-2xl overflow-hidden flex flex-col">
          <div className="bg-[#075e54] px-4 pt-6 pb-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#ff2d3f] to-[#a3101b] grid place-items-center font-bold text-sm">EG</div>
            <div><div className="font-semibold text-[15px]">{L("Assistente ERP Garimpo", "Mining ERP Assistant")}</div><div className="text-[11px] text-white/75">online</div></div>
          </div>
          <div className="flex-1 scroll-y p-3 space-y-2 bg-[#0b141a]" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.035) 1px, transparent 1px)", backgroundSize: "16px 16px" }}>
            {thread.map((m) => (
              <div key={m.id} className={`max-w-[85%] rounded-lg px-2.5 py-1.5 text-[13px] leading-snug ${m.direction === "in" ? "bg-[#202c33]" : "bg-[#005c4b] ml-auto"}`}>
                <div className="text-[11px] font-semibold text-[#53bdeb] mb-0.5">{m.direction === "in" ? m.contact : `→ ${m.contact}`}</div>
                {m.kind === "photo" && <div className="h-20 rounded bg-[#fbf8ee] text-[#1e3a8a] px-2 py-1 mb-1 text-[15px] leading-4" style={{ fontFamily: "Caveat, cursive" }}>1 balde oleo 15w40<br />12 par luva<br />10 arros 5k</div>}
                <div>{m.body}</div>
                <div className="text-[10px] text-white/50 text-right mt-0.5">{c.time(m.ts)}{m.direction === "out" && " ✓✓"}</div>
              </div>
            ))}
          </div>
          <div className="bg-[#1f2c34] p-2 flex gap-2 items-center"><div className="flex-1 rounded-full bg-[#2a3942] px-4 py-2 text-[13px] text-white/50">{L("Mensagem", "Message")}</div><div className="w-9 h-9 rounded-full bg-[#00a884] grid place-items-center"><Mic size={16} /></div></div>
        </div>
        <div className="space-y-4">
          <section className="panel p-6 bg-gradient-to-br from-[#1a0709] to-[#0e0e11]">
            <div className="font-cond font-bold text-3xl">{L("Sem treinamento. Sem aplicativo novo.", "No training. No new app.")}</div>
            <p className="text-zinc-300 mt-2">{L("Tudo o que acontece no WhatsApp entra no ERP com nome, data e hora.", "Everything on WhatsApp is recorded in the ERP with name, date and time.")}</p>
          </section>
          <div className="grid grid-cols-2 gap-4">
            {feats.map(([Icon, title, d]) => (
              <div key={title} className="panel p-5 flex gap-4"><span className="w-11 h-11 rounded-xl bg-[#00a884]/15 text-[#25d366] grid place-items-center shrink-0"><Icon size={20} /></span><div><b className="text-[15px]">{title}</b><p className="text-[13.5px] text-zinc-400 mt-1">{d}</p></div></div>
            ))}
            <Link href="/compras" className="panel p-5 flex gap-4 hover:!border-red"><span className="w-11 h-11 rounded-xl bg-red/15 text-red grid place-items-center shrink-0"><Send size={20} /></span><div><b className="text-[15px]">{t("nav_purchases")}</b><p className="text-[13.5px] text-zinc-400 mt-1">{L("Veja os pedidos que chegaram pelo WhatsApp →", "See requests that came in via WhatsApp →")}</p></div></Link>
          </div>
          <p className="flex gap-2 text-xs text-mut"><Info size={14} />{t("wa_note")}</p>
        </div>
      </div>
    </>
  );
}
