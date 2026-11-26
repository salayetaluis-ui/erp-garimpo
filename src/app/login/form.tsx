"use client";
import { useActionState, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { login, setLang } from "../actions";
import { dict, type Lang } from "@/lib/i18n";

const DEMO = [
  ["r_owner", "dono@erpgarimpo.com"],
  ["r_manager", "gerente@erpgarimpo.com"],
  ["r_foreman", "encarregado@erpgarimpo.com"],
  ["r_warehouse", "almoxarife@erpgarimpo.com"],
] as const;

export default function LoginForm({ lang }: { lang: Lang }) {
  const t = dict[lang];
  const [state, action, pending] = useActionState(login, null);
  const email = useRef<HTMLInputElement>(null);
  const pass = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const [, start] = useTransition();
  const pick = (e: string) => {
    if (email.current && pass.current) { email.current.value = e; pass.current.value = "demo123"; form.current?.requestSubmit(); }
  };
  return (
    <>
      <form ref={form} action={action} className="space-y-4">
        <div><label className="lbl" htmlFor="email">{t.email}</label><input ref={email} id="email" name="email" type="email" required className="inp" autoComplete="username" /></div>
        <div><label className="lbl" htmlFor="password">{t.password}</label><input ref={pass} id="password" name="password" type="password" required className="inp" autoComplete="current-password" /></div>
        {state?.error && <p className="text-red text-sm">{t.login_error}</p>}
        <button disabled={pending} className="btn btn-red w-full py-3 text-base">{pending ? "…" : t.enter}</button>
      </form>
      <div className="mt-8">
        <div className="text-xs uppercase tracking-wider text-dim font-semibold mb-3">{t.demo_access} · demo123</div>
        <div className="grid grid-cols-2 gap-2">
          {DEMO.map(([r, e]) => (
            <button key={e} onClick={() => pick(e)} className="btn btn-ghost justify-start text-left"><span className="w-2 h-2 rounded-full bg-red" />{t[r]}</button>
          ))}
        </div>
      </div>
      <div className="mt-8 flex gap-2 text-sm">
        {(["pt", "en"] as Lang[]).map((l) => (
          <button key={l} onClick={() => start(async () => { await setLang(l); router.refresh(); })} className={`px-3 py-1 rounded-md font-bold ${lang === l ? "bg-red" : "text-mut border border-line"}`}>{l === "pt" ? "Português" : "English"}</button>
        ))}
      </div>
    </>
  );
}
