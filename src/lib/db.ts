import "server-only";
import { SCHEMA } from "./schema";
import { seed } from "./seed";

type Row = Record<string, any>;
type Exec = (text: string, params?: unknown[]) => Promise<Row[]>;

type DbState = { exec: Exec; ready: Promise<void> };
const g = globalThis as unknown as { __erpDb?: DbState };

async function makeExec(): Promise<Exec> {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (url) {
    // PostgreSQL (Supabase). prepare:false é necessário no pooler do Supabase.
    const postgres = (await import("postgres")).default;
    const sql = postgres(url, { prepare: false, max: 5, idle_timeout: 20 });
    return async (text, params = []) => (await sql.unsafe(text, params as any[])) as unknown as Row[];
  }
  // Sem DATABASE_URL: banco embutido (PGlite). Local: salvo em ./.data. Na Vercel: em memória.
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = process.env.VERCEL ? undefined : "./.data/pglite";
  if (dir) (await import("node:fs")).mkdirSync(dir, { recursive: true });
  const db = new PGlite(dir);
  return async (text, params = []) => (await db.query(text, params as any[])).rows as Row[];
}

async function init(exec: Exec) {
  for (const stmt of SCHEMA.split(";").map((s) => s.trim()).filter(Boolean)) await exec(stmt);
  const r = await exec("select count(*)::int as n from users");
  if (Number(r[0].n) === 0) {
    try { await seed(exec); } catch (e) { console.error("seed", e); }
  }
  if (process.env.DEMO_MODE !== "false") await rollDemo(exec);
}

/** Modo demonstração: mantém os dados de exemplo sempre "atuais", deslocando as datas
 *  para frente na mesma quantidade de dias que se passaram desde a última atualização. */
async function rollDemo(exec: Exec) {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Manaus" });
  const base = (await exec("select value from settings where key='demo_base'"))[0]?.value;
  if (!base) { await exec("insert into settings(key,value) values('demo_base',$1) on conflict (key) do nothing", [today]); return; }
  const n = Math.round((new Date(today + "T12:00:00Z").getTime() - new Date(base + "T12:00:00Z").getTime()) / 86400000);
  if (n <= 0) return;
  const upd = await exec("update settings set value=$1 where key='demo_base' and value=$2 returning key", [today, base]);
  if (!upd.length) return; // outra instância já atualizou
  const d = (t: string, c: string) => exec(`update ${t} set ${c}=to_char(${c}::date + $1::int,'YYYY-MM-DD')`, [n]);
  const ts = (t: string, c: string) => exec(`update ${t} set ${c}=to_char(${c}::timestamp + make_interval(days => $1::int),'YYYY-MM-DD"T"HH24:MI:SS') where ${c} is not null`, [n]);
  await d("production", "date"); await d("finance", "date"); await d("ledger", "date"); await d("documents", "expires_on");
  await d("ptw", "valid_until"); await d("ptw", "created_at"); await d("workers", "admission");
  await ts("purchase_requests", "created_at"); await ts("purchase_requests", "decided_at"); await ts("stock_moves", "created_at");
  await ts("events", "ts"); await ts("messages", "ts");
}

function state(): DbState {
  if (!g.__erpDb) {
    let exec!: Exec;
    const ready = (async () => {
      exec = await makeExec();
      await init(exec);
    })();
    g.__erpDb = { exec: (t, p) => ready.then(() => exec(t, p)), ready };
  }
  return g.__erpDb;
}

export async function q<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  return (await state().exec(text, params)) as T[];
}
export async function q1<T = Row>(text: string, params: unknown[] = []): Promise<T | undefined> {
  return (await q<T>(text, params))[0];
}
export async function setting(key: string, fallback = ""): Promise<string> {
  const r = await q1<{ value: string }>("select value from settings where key=$1", [key]);
  return r?.value ?? fallback;
}
