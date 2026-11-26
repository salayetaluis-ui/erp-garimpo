import Link from "next/link";
import { LayoutGrid, Camera, Mic } from "lucide-react";
import { dict, type Lang } from "@/lib/i18n";

export function ModeTabs({ on, lang }: { on: "catalog" | "photo" | "audio"; lang: Lang }) {
  const t = dict[lang];
  const items = [["catalog", "/compras/novo", LayoutGrid, t.pick_items, false], ["photo", "/compras/ia", Camera, t.photo_list, true], ["audio", "/compras/ia?m=audio", Mic, t.voice, true]] as const;
  return (
    <div className="flex bg-panel border border-line rounded-xl p-1 gap-1 mr-4">
      {items.map(([k, href, Icon, label, ai]) => (
        <Link key={k} href={href} className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13.5px] font-semibold whitespace-nowrap ${on === k ? "bg-red text-white" : "text-zinc-300 hover:text-white"}`}>
          <Icon size={16} />{label}{ai && <span className="text-[10px] font-extrabold bg-white text-red px-1.5 rounded">{lang === "pt" ? "IA" : "AI"}</span>}
        </Link>
      ))}
    </div>
  );
}
