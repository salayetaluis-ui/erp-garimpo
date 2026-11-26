"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { q, q1 } from "@/lib/db";
import { createSession, requireSession, canApprove, canStock, COOKIE, type Role } from "@/lib/auth";
import { nowTs, today } from "@/lib/ctx";

const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const n = (f: FormData, k: string) => Number(String(f.get(k) ?? "0").replace(",", ".")) || 0;
const event = (level: string, pt: string, en: string) => q("insert into events(ts,level,text_pt,text_en) values($1,$2,$3,$4)", [nowTs(), level, pt, en]);

// ---------- sessão / idioma ----------
export async function setLang(lang: "pt" | "en") {
  (await cookies()).set("lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365 });
}

export async function login(_: unknown, f: FormData) {
  const email = s(f, "email").toLowerCase();
  const u = await q1<{ id: number; name: string; email: string; role: Role; password_hash: string }>("select * from users where lower(email)=$1", [email]);
  if (!u || !bcrypt.compareSync(s(f, "password"), u.password_hash)) return { error: true };
  await createSession({ id: u.id, name: u.name, email: u.email, role: u.role });
  redirect("/");
}

export async function logout() {
  (await cookies()).delete(COOKIE);
}

// ---------- produção ----------
export async function addProduction(f: FormData) {
  const me = await requireSession();
  await q("insert into production(date,area_id,tons,gold_g,notes,created_by) values($1,$2,$3,$4,$5,$6)", [s(f, "date") || today(), n(f, "area_id"), n(f, "tons"), n(f, "gold_g"), s(f, "notes") || null, me.name]);
  revalidatePath("/", "layout");
}

// ---------- equipamentos ----------
export async function setEquipmentStatus(id: number, status: string) {
  await requireSession();
  await q("update equipment set status=$1, speed_kmh=case when $1='operating' then speed_kmh else 0 end where id=$2", [status, id]);
  const e = await q1<{ code: string; name: string }>("select code,name from equipment where id=$1", [id]);
  if (e) await event(status === "operating" ? "ok" : "warn", `${e.name} (${e.code}) → ${({ operating: "Em operação", maintenance: "Manutenção", unavailable: "Indisponível", available: "Disponível" } as any)[status]}`, `${e.name} (${e.code}) → ${status}`);
  revalidatePath("/", "layout");
}

export async function addEquipment(f: FormData) {
  await requireSession();
  const c = await q1<{ lat: number; lng: number }>("select lat,lng from areas where id=$1", [n(f, "area_id")]);
  const jitter = () => (Math.random() - 0.5) * 0.006;
  await q("insert into equipment(code,name,type,status,area_id,lat,lng,fuel_pct,rate_th) values($1,$2,$3,'available',$4,$5,$6,100,0)", [s(f, "code"), s(f, "name"), s(f, "type"), n(f, "area_id"), (c?.lat ?? 0) + jitter(), (c?.lng ?? 0) + jitter()]);
  revalidatePath("/", "layout");
}

// ---------- mão de obra ----------
export async function addWorker(f: FormData) {
  await requireSession();
  const nat = s(f, "nationality") || "BR";
  const last = await q1<{ m: number }>("select coalesce(max(id),0)::int as m from workers");
  const code = `${nat}-${78431 + Number(last?.m ?? 0)}`;
  const r = await q<{ id: number }>("insert into workers(code,name,nationality,job,area_id,admission,pay_scheme,pay_value,phone) values($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id", [code, s(f, "name"), nat, s(f, "job"), n(f, "area_id"), s(f, "admission") || today(), s(f, "pay_scheme") || "daily", n(f, "pay_value"), s(f, "phone") || null]);
  await event("info", `Novo colaborador: ${s(f, "name")}`, `New worker: ${s(f, "name")}`);
  revalidatePath("/", "layout");
  redirect(`/mao-de-obra/${r[0].id}`);
}

export async function addDocument(f: FormData) {
  await requireSession();
  await q("insert into documents(worker_id,type,number,expires_on) values($1,$2,$3,$4)", [n(f, "worker_id"), s(f, "type"), s(f, "number"), s(f, "expires_on")]);
  revalidatePath("/", "layout");
}

export async function addLedger(f: FormData) {
  await requireSession();
  const sign = s(f, "sign") === "-" ? -1 : 1;
  await q("insert into ledger(worker_id,date,description,amount) values($1,$2,$3,$4)", [n(f, "worker_id"), today(), s(f, "description"), sign * Math.abs(n(f, "amount"))]);
  revalidatePath("/", "layout");
}

export async function sendStatement(workerId: number) {
  const me = await requireSession();
  const w = await q1<{ name: string }>("select name from workers where id=$1", [workerId]);
  const b = await q1<{ b: number }>("select coalesce(sum(amount),0)::float as b from ledger where worker_id=$1", [workerId]);
  if (w) await q("insert into messages(ts,contact,direction,body,kind) values($1,$2,'out',$3,'text')", [nowTs(), w.name, `📄 Extrato enviado por ${me.name}. Saldo a receber: R$ ${Number(b?.b ?? 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`]);
  revalidatePath("/whatsapp");
}

// ---------- PTW ----------
export async function addPtw(f: FormData) {
  const me = await requireSession();
  const last = await q1<{ m: number }>("select max(split_part(code,'-',2)::int)::int as m from ptw");
  const num = Number(last?.m ?? 4580) + 1;
  await q("insert into ptw(code,activity,area_id,status,valid_until,requested_by,created_at) values($1,$2,$3,'pending',$4,$5,$6)", [`PTW-${num}`, s(f, "activity"), n(f, "area_id"), s(f, "valid_until") || today(), me.name, today()]);
  await event("info", `Permissão de trabalho PTW-${num} aguardando aprovação`, `Work permit PTW-${num} awaiting approval`);
  revalidatePath("/", "layout");
}

export async function setPtwStatus(id: number, status: string) {
  const me = await requireSession();
  if ((status === "approved" || status === "rejected") && !canApprove(me.role)) return;
  await q("update ptw set status=$1, approved_by=case when $1 in ('approved','rejected') then $2 else approved_by end where id=$3", [status, me.name, id]);
  revalidatePath("/", "layout");
}

// ---------- compras ----------
async function nextReqCode() {
  const last = await q1<{ m: number }>("select max(split_part(code,'-',2)::int)::int as m from purchase_requests");
  return `REQ-${String(Number(last?.m ?? 139) + 1).padStart(4, "0")}`;
}

export async function createRequest(input: { items: { product_id: number; qty: number; raw_text?: string }[]; source: string; area_id: number; notes?: string }) {
  const me = await requireSession();
  const items = input.items.filter((i) => i.qty > 0);
  if (!items.length) return { error: "empty" };
  const prods = await q<{ id: number; price: number; name_pt: string }>(`select id,price,name_pt from products where id = any($1::int[])`, [items.map((i) => i.product_id)]);
  const price = (id: number) => Number(prods.find((p) => p.id === id)?.price ?? 0);
  const total = items.reduce((a, i) => a + i.qty * price(i.product_id), 0);
  const code = await nextReqCode();
  const r = await q<{ id: number }>("insert into purchase_requests(code,status,source,requested_by,area_id,notes,total,created_at) values($1,'pending',$2,$3,$4,$5,$6,$7) returning id", [code, input.source, me.name, input.area_id, input.notes || null, total, nowTs()]);
  for (const i of items) await q("insert into purchase_items(request_id,product_id,qty,price,raw_text) values($1,$2,$3,$4,$5)", [r[0].id, i.product_id, i.qty, price(i.product_id), i.raw_text || null]);
  await q("insert into messages(ts,contact,direction,body,kind) values($1,'Nathan','out',$2,'text')", [nowTs(), `🔔 Aprovação pendente: ${code} · ${me.name} · R$ ${total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`]);
  await event("info", `Pedido ${code} aguardando aprovação`, `Request ${code} awaiting approval`);
  revalidatePath("/", "layout");
  return { id: r[0].id, code };
}

export async function decideRequest(id: number, decision: "approved" | "rejected" | "delivered") {
  const me = await requireSession();
  if (decision !== "delivered" && !canApprove(me.role)) return { error: "role" };
  if (decision === "delivered" && !canStock(me.role)) return { error: "role" };
  const rq = await q1<{ code: string; status: string }>("select code,status from purchase_requests where id=$1", [id]);
  if (!rq) return { error: "nf" };
  await q("update purchase_requests set status=$1, decided_by=$2, decided_at=$3 where id=$4", [decision, me.name, nowTs(), id]);
  if (decision === "delivered") {
    const items = await q<{ product_id: number; qty: number }>("select product_id,qty from purchase_items where request_id=$1", [id]);
    for (const it of items) {
      await q("update products set stock=greatest(stock-$1,0) where id=$2", [it.qty, it.product_id]);
      await q("insert into stock_moves(product_id,qty,reason,ref,created_at) values($1,$2,'Entrega de pedido',$3,$4)", [it.product_id, -it.qty, rq.code, nowTs()]);
    }
  }
  const label = { approved: ["aprovado", "approved", "ok"], rejected: ["recusado", "rejected", "danger"], delivered: ["entregue", "delivered", "ok"] }[decision];
  await event(label[2], `Pedido ${rq.code} ${label[0]} por ${me.name}`, `Request ${rq.code} ${label[1]} by ${me.name}`);
  revalidatePath("/", "layout");
  return { ok: true };
}

// ---------- almoxarifado ----------
export async function adjustStock(f: FormData) {
  const me = await requireSession();
  const qty = (s(f, "dir") === "out" ? -1 : 1) * Math.abs(n(f, "qty"));
  await q("update products set stock=greatest(stock+$1,0) where id=$2", [qty, n(f, "product_id")]);
  await q("insert into stock_moves(product_id,qty,reason,ref,created_at) values($1,$2,$3,$4,$5)", [n(f, "product_id"), qty, s(f, "reason") || (qty > 0 ? "Entrada manual" : "Saída manual"), me.name, nowTs()]);
  revalidatePath("/", "layout");
}

// ---------- financeiro ----------
export async function addFinance(f: FormData) {
  await requireSession();
  await q("insert into finance(date,kind,category,description,amount) values($1,$2,$3,$4,$5)", [s(f, "date") || today(), s(f, "kind"), s(f, "category"), s(f, "description"), Math.abs(n(f, "amount"))]);
  revalidatePath("/", "layout");
}

// ---------- whatsapp (simulado) ----------
export async function simulateWhatsapp() {
  await requireSession();
  const t = nowTs();
  await q("insert into messages(ts,contact,direction,body,kind) values($1,'Ryan Singh','in',$2,'audio')", [t, '🎤 Áudio (0:07): "Manda cinco galão de água e duas bota pra frente norte."']);
  const res = await createRequestAs("Ryan Singh", 1, "whatsapp", [{ product_id: 12, qty: 5, raw_text: "cinco galão de água" }, { product_id: 10, qty: 2, raw_text: "duas bota" }]);
  await q("insert into messages(ts,contact,direction,body,kind) values($1,'Ryan Singh','out',$2,'text')", [nowTs(), `Entendi seu pedido: 5× Água mineral 5 L, 2× Bota de borracha. Pedido ${res.code} enviado para aprovação.`]);
  revalidatePath("/", "layout");
}

async function createRequestAs(by: string, area: number, source: string, items: { product_id: number; qty: number; raw_text?: string }[]) {
  const prods = await q<{ id: number; price: number }>("select id,price from products");
  const price = (id: number) => Number(prods.find((p) => p.id === id)?.price ?? 0);
  const total = items.reduce((a, i) => a + i.qty * price(i.product_id), 0);
  const code = await nextReqCode();
  const r = await q<{ id: number }>("insert into purchase_requests(code,status,source,requested_by,area_id,total,created_at) values($1,'pending',$2,$3,$4,$5,$6) returning id", [code, source, by, area, total, nowTs()]);
  for (const i of items) await q("insert into purchase_items(request_id,product_id,qty,price,raw_text) values($1,$2,$3,$4,$5)", [r[0].id, i.product_id, i.qty, price(i.product_id), i.raw_text || null]);
  await event("info", `Pedido ${code} recebido pelo WhatsApp`, `Request ${code} received via WhatsApp`);
  return { code };
}

export async function sendDailySummary() {
  await requireSession();
  const p = await q1<{ t: number; g: number }>("select coalesce(sum(tons),0)::float t, coalesce(sum(gold_g),0)::float g from production where date=$1", [today()]);
  const pend = await q1<{ n: number }>("select count(*)::int n from purchase_requests where status='pending'");
  await q("insert into messages(ts,contact,direction,body,kind) values($1,'Nathan','out',$2,'text')", [nowTs(), `📊 Resumo do dia: Produção ${Math.round(p?.t ?? 0)} t · Ouro ${Math.round(p?.g ?? 0)} g · ${pend?.n ?? 0} pedidos aguardando aprovação.`]);
  revalidatePath("/whatsapp");
}

// ---------- configurações ----------
export async function saveSettings(f: FormData) {
  const me = await requireSession();
  if (!canApprove(me.role)) return;
  for (const k of ["op_name", "location", "currency", "gold_price", "map_lat", "map_lng"]) {
    const v = s(f, k);
    if (v) await q("insert into settings(key,value) values($1,$2) on conflict (key) do update set value=excluded.value", [k, v]);
  }
  revalidatePath("/", "layout");
}
