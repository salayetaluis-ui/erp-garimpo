import { q } from "@/lib/db";

export const dynamic = "force-dynamic";

// Verifica o banco (e cria/popula as tabelas na primeira chamada)
export async function GET() {
  try {
    const r = await q<{ n: number }>("select count(*)::int as n from users");
    return Response.json({ ok: true, db: process.env.DATABASE_URL || process.env.POSTGRES_URL ? "postgres" : "pglite", users: r[0].n });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
