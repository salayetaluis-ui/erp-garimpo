"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, X, PackageCheck, LoaderCircle } from "lucide-react";
import { dict, type Lang } from "@/lib/i18n";
import { decideRequest } from "@/app/actions";

export default function Decide({ id, status, lang, approver, stocker }: { id: number; status: string; lang: Lang; approver: boolean; stocker: boolean }) {
  const t = dict[lang];
  const router = useRouter();
  const [busy, start] = useTransition();
  const [toast, setToast] = useState("");
  const act = (d: "approved" | "rejected" | "delivered", msg: string) =>
    start(async () => { await decideRequest(id, d); setToast(msg); router.refresh(); });
  if (status === "delivered" || status === "rejected") return toast ? <div className="panel p-4 text-ok font-semibold">{toast}</div> : null;
  return (
    <section className="panel p-5 space-y-2">
      {status === "pending" && (approver ? (
        <>
          <button disabled={busy} onClick={() => act("approved", t.approved_ok)} className="btn btn-ok w-full !py-3">{busy ? <LoaderCircle size={17} className="animate-spin" /> : <Check size={17} />}{t.approve}</button>
          <button disabled={busy} onClick={() => act("rejected", t.rejected_ok)} className="btn btn-ghost w-full"><X size={16} />{t.reject}</button>
        </>
      ) : <p className="text-sm text-mut">{t.owner_approves}</p>)}
      {status === "approved" && (stocker ? (
        <button disabled={busy} onClick={() => act("delivered", t.delivered_ok)} className="btn btn-red w-full !py-3">{busy ? <LoaderCircle size={17} className="animate-spin" /> : <PackageCheck size={17} />}{t.deliver}</button>
      ) : <p className="text-sm text-mut">{t.wh_title}</p>)}
      {toast && <p className="text-ok text-sm font-semibold">{toast}</p>}
    </section>
  );
}
