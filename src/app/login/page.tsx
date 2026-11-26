import { getLang } from "@/lib/ctx";
import { dict } from "@/lib/i18n";
import LoginForm from "./form";
import { Logo } from "@/components/shell";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const lang = await getLang();
  const t = dict[lang];
  return (
    <div className="min-h-screen grid lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden lg:block overflow-hidden">
        <img src="/img/header-excavator.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-black/40 to-bg" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-transparent to-black/40" />
        <div className="relative z-10 p-12 h-full flex flex-col">
          <Logo big />
          <div className="mt-auto">
            <div className="font-cond font-bold text-5xl leading-[1.02]">{t.tagline1}<br />{t.tagline2}</div>
            <p className="text-zinc-300 mt-4 max-w-md text-lg">{t.dash_sub}</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-[400px]">
          <div className="lg:hidden mb-8"><Logo /></div>
          <div className="flex items-center gap-3 mb-1"><span className="slash" /><h1 className="font-cond font-bold text-3xl">{t.login_title}</h1></div>
          <p className="text-mut mb-8 ml-7">ERP Garimpo · Salayeta Tech</p>
          <LoginForm lang={lang} />
        </div>
      </div>
    </div>
  );
}
