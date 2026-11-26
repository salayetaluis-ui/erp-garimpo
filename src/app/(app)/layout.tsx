import { Sidebar } from "@/components/shell";
import { ctx } from "@/lib/ctx";
import { q1 } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { lang } = await ctx();
  const p = await q1<{ n: number }>("select count(*)::int as n from purchase_requests where status='pending'");
  return (
    <div className="flex min-h-screen">
      <Sidebar lang={lang} pending={Number(p?.n ?? 0)} />
      <main className="flex-1 min-w-0 px-7 py-6 overflow-x-hidden">{children}</main>
    </div>
  );
}
