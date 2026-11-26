import "server-only";
import { cookies } from "next/headers";
import { tr, type Key, type Lang } from "./i18n";
import { setting } from "./db";
import { requireSession } from "./auth";

export async function getLang(): Promise<Lang> {
  return (await cookies()).get("lang")?.value === "en" ? "en" : "pt";
}

/** Contexto de cada página: sessão, idioma, tradução e formatadores. */
export async function ctx() {
  const [session, lang, currency] = await Promise.all([requireSession(), getLang(), setting("currency", "BRL")]);
  const loc = lang === "pt" ? "pt-BR" : "en-US";
  const t = (k: Key) => tr(lang, k);
  const num = (v: number, d = 0) => Number(v).toLocaleString(loc, { minimumFractionDigits: d, maximumFractionDigits: d });
  const money = (v: number, d = 2) => {
    const sym = currency === "GYD" ? "G$" : currency === "USD" ? "US$" : "R$";
    return `${sym} ${num(v, d)}`;
  };
  const date = (s: string) => {
    if (!s) return "";
    const [y, m, d] = s.slice(0, 10).split("-");
    return lang === "pt" ? `${d}/${m}/${y}` : `${m}/${d}/${y}`;
  };
  const short = (s: string) => date(s).slice(0, 5);
  const time = (s: string) => new Date(s.length > 19 ? s : s + "Z").toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit", timeZone: TZ });
  const dateTime = (s: string) => `${date(new Date(s + "Z").toLocaleDateString("en-CA", { timeZone: TZ }))} ${time(s)}`;
  return { session, lang, t, num, money, date, short, time, dateTime, currency, loc };
}

export const TZ = "America/Manaus";
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: TZ });
export const daysUntil = (s: string) => Math.round((new Date(s + "T12:00:00").getTime() - new Date(today() + "T12:00:00").getTime()) / 86400000);
export const nowTs = () => new Date().toISOString().slice(0, 19);
