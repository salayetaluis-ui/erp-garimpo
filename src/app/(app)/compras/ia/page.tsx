import { ctx } from "@/lib/ctx";
import { q } from "@/lib/db";
import { PageHead } from "@/components/ui";
import { ModeTabs } from "@/components/mode-tabs";
import AiRequest from "./ai";
import type { Product } from "../novo/catalog";

export default async function AiPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m } = await searchParams;
  const mode = m === "audio" ? "audio" : "photo";
  const c = await ctx();
  const products = await q<Product>("select id,sku,name_pt,name_en,unit_pt,unit_en,category,price,stock,min_stock,art from products");
  const areas = await q<{ id: number; name: string }>("select id,name from areas order by id");
  return (
    <>
      <PageHead crumbs={[c.t("nav_purchases"), c.t("ai_title")]} title={c.t("ai_title")} sub={c.t("ai_sub")} actions={<ModeTabs on={mode} lang={c.lang} />} />
      <AiRequest key={mode} mode={mode} lang={c.lang} currency={c.currency} areas={areas} products={products.map((p) => ({ ...p, price: Number(p.price), stock: Number(p.stock), min_stock: Number(p.min_stock) }))} />
    </>
  );
}
