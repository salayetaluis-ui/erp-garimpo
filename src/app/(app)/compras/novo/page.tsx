import { ModeTabs } from "@/components/mode-tabs";
import { ctx } from "@/lib/ctx";
import { q } from "@/lib/db";
import { PageHead } from "@/components/ui";
import Catalog, { type Product } from "./catalog";

export default async function NewRequest() {
  const c = await ctx();
  const { t, lang } = c;
  const products = await q<Product>("select id,sku,name_pt,name_en,unit_pt,unit_en,category,price,stock,min_stock,art from products order by array_position(array['fuel','lubricant','parts','food','ppe','camp'], category), id");
  const areas = await q<{ id: number; name: string }>("select id,name from areas order by id");
  return (
    <>
      <PageHead crumbs={[t("nav_purchases"), t("new_request")]} title={t("new_request")} sub={t("cat_sub")} actions={<ModeTabs on="catalog" lang={lang} />} />
      <Catalog products={products.map((p) => ({ ...p, price: Number(p.price), stock: Number(p.stock), min_stock: Number(p.min_stock) }))} areas={areas} lang={lang} currency={c.currency} requester={c.session.name} />
    </>
  );
}
