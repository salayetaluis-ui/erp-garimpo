import bcrypt from "bcryptjs";

type Exec = (text: string, params?: unknown[]) => Promise<Record<string, any>[]>;

const day = (offset: number) => {
  const d = new Date(Date.now() + offset * 86400000);
  return d.toLocaleDateString("en-CA", { timeZone: "America/Manaus" });
};
const ts = (minutesAgo: number) => new Date(Date.now() - minutesAgo * 60000).toISOString().slice(0, 19);

// Dados de demonstração: datas sempre relativas a hoje, para a prévia parecer atual.
export async function seed(x: Exec) {
  const LAT = -6.2535, LNG = -55.7862;
  const settings: [string, string][] = [
    ["op_name", "Operação de Garimpo"],
    ["location", "Manaus - AM"],
    ["currency", "BRL"],
    ["gold_price", "560"],
    ["map_lat", String(LAT)],
    ["map_lng", String(LNG)],
  ];
  for (const [k, v] of settings) await x("insert into settings(key,value) values($1,$2)", [k, v]);

  const hash = bcrypt.hashSync("demo123", 8);
  const users = [
    ["Nathan", "dono@erpgarimpo.com", "owner"],
    ["Carlos Mendes", "gerente@erpgarimpo.com", "manager"],
    ["José Ribamar", "encarregado@erpgarimpo.com", "foreman"],
    ["Kevin Persaud", "almoxarife@erpgarimpo.com", "warehouse"],
  ];
  for (const [n, e, r] of users) await x("insert into users(name,email,password_hash,role) values($1,$2,$3,$4)", [n, e, hash, r]);

  const areas = [
    ["Frente Norte", "/img/area1.jpg", 190, LAT + 0.012, LNG - 0.004],
    ["Frente Central", "/img/area2.jpg", 150, LAT + 0.002, LNG + 0.002],
    ["Frente Sul", "/img/area3.jpg", 110, LAT - 0.01, LNG - 0.006],
    ["Frente Leste", "/img/area4.jpg", 70, LAT - 0.001, LNG + 0.016],
  ];
  for (const a of areas) await x("insert into areas(name,thumb,target_t,lat,lng) values($1,$2,$3,$4,$5)", a);

  // Colaboradores
  const W: [string, string, string, number, number, string, number][] = [
    ["João Carlos Silva", "BR", "Operador de Máquinas", 1, -620, "daily", 280],
    ["Rafael Souza Lima", "BR", "Minerador", 2, -310, "percent", 1],
    ["Michael Johnson", "GY", "Operador de Escavadeira", 3, -900, "daily", 300],
    ["Pedro Henrique Costa", "BR", "Técnico de Manutenção", 1, -470, "monthly", 6500],
    ["David Williams", "GY", "Minerador", 4, -80, "percent", 1],
    ["Antônio Carlos Reis", "BR", "Operador de Máquinas", 1, -1200, "daily", 280],
    ["Francisco Lima", "BR", "Jateiro", 2, -260, "percent", 1],
    ["Raimundo Souza", "BR", "Cozinheiro", 2, -700, "monthly", 3200],
    ["Kevin Persaud", "GY", "Almoxarife", 2, -540, "monthly", 4800],
    ["Marcos Pereira", "BR", "Balseiro", 3, -150, "percent", 1],
    ["Ryan Singh", "GY", "Motorista", 1, -400, "daily", 250],
    ["Devon Charles", "GY", "Operador de Pá Carregadeira", 4, -330, "daily", 280],
    ["José Ribamar", "BR", "Encarregado", 2, -1000, "percent", 3],
    ["Luiz Fernando Alves", "BR", "Eletricista", 1, -210, "monthly", 5200],
    ["Andre Thomas", "GY", "Minerador", 3, -60, "percent", 1],
    ["Sebastião Moura", "BR", "Motorista", 4, -820, "daily", 250],
    ["Wellington Brito", "BR", "Mecânico", 2, -380, "monthly", 5600],
    ["Shane Ramsaroop", "GY", "Ajudante Geral", 3, -40, "daily", 180],
  ];
  let i = 0;
  for (const [name, nat, job, area, adm, pay, val] of W) {
    i++;
    const code = `${nat}-${78430 + i}`;
    const r = await x(
      "insert into workers(code,name,nationality,job,area_id,admission,pay_scheme,pay_value,phone) values($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id",
      [code, name, nat, job, area, day(adm), pay, val, `+55 92 9${8100 + i}-${4200 + i * 7}`]
    );
    const id = r[0].id;
    // Documentos com vencimentos variados (alguns vencidos, alguns a vencer)
    const offs = [400 + i * 23, 18 + (i % 5) * 9, 160 - i * 11, i % 6 === 0 ? -55 : 200 + i * 5];
    const types = nat === "GY" ? ["passport", "medical", "operator_cert", "work_permit"] : ["passport", "medical", "asl", "work_permit"];
    for (let k = 0; k < types.length; k++) {
      await x("insert into documents(worker_id,type,number,expires_on) values($1,$2,$3,$4)", [id, types[k], `${types[k].slice(0, 2).toUpperCase()}${100000 + i * 37 + k}`, day(offs[k])]);
    }
    // Conta corrente do colaborador
    await x("insert into ledger(worker_id,date,description,amount) values($1,$2,$3,$4)", [id, day(-25), "Saldo anterior", 400 + i * 85]);
    if (i % 2) await x("insert into ledger(worker_id,date,description,amount) values($1,$2,$3,$4)", [id, day(-18), "Vale em dinheiro", -(200 + i * 20)]);
    if (i % 3 === 0) await x("insert into ledger(worker_id,date,description,amount) values($1,$2,$3,$4)", [id, day(-9), "Compra no almoxarifado (EPI)", -96]);
    await x("insert into ledger(worker_id,date,description,amount) values($1,$2,$3,$4)", [id, day(-1), pay === "percent" ? `Produção · ${val}% da frente` : pay === "daily" ? "Diárias trabalhadas (22)" : "Salário do mês", pay === "percent" ? 2600 * val : pay === "daily" ? val * 22 : val]);
  }

  const ptws = [
    ["PTW-4587", "Trabalho em Altura", 1, "pending", 3, "José Ribamar"],
    ["PTW-4586", "Manutenção Elétrica", 2, "approved", 3, "Luiz Fernando Alves"],
    ["PTW-4585", "Operação de Máquinas", 2, "in_progress", 2, "José Ribamar"],
    ["PTW-4584", "Escavações", 3, "closed", 1, "Marcos Pereira"],
    ["PTW-4583", "Desmonte Hidráulico", 4, "approved", 6, "José Ribamar"],
    ["PTW-4582", "Espaço Confinado", 3, "closed", -2, "Pedro Henrique Costa"],
  ] as const;
  for (const [c, a, ar, s, v, rq] of ptws)
    await x("insert into ptw(code,activity,area_id,status,valid_until,requested_by,approved_by,created_at) values($1,$2,$3,$4,$5,$6,$7,$8)", [c, a, ar, s, day(v), rq, s === "pending" ? null : "Nathan", day(v - 4)]);

  // Histórico de PTWs encerradas (para o gráfico mensal)
  const acts = ["Operação de Máquinas", "Escavações", "Manutenção Elétrica", "Trabalho em Altura", "Desmonte Hidráulico"];
  let pn = 4400;
  for (const [mAgo, cnt] of [[4, 42], [3, 38], [2, 51], [1, 47]] as const) {
    for (let k = 0; k < cnt; k++) {
      const now = new Date();
      const dt = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - mAgo, 1 + (k % 27), 12));
      const off = Math.round((dt.getTime() - now.getTime()) / 86400000);
      await x("insert into ptw(code,activity,area_id,status,valid_until,requested_by,approved_by,created_at) values($1,$2,$3,'closed',$4,'José Ribamar','Nathan',$5)", [`PTW-${pn++}`, acts[k % 5], (k % 4) + 1, day(off + 3), day(off)]);
    }
  }

  // Equipamentos (posições ao redor do centro do mapa)
  const E: [string, string, string, string, number, number, number, number, number][] = [
    ["EQ-0047", "Escavadeira CAT 320D", "excavator", "operating", 1, 0.010, -0.007, 72, 42],
    ["EQ-0048", "Escavadeira CAT 320D", "excavator", "operating", 1, 0.014, -0.001, 64, 39],
    ["EQ-0051", "Escavadeira Komatsu PC200", "excavator", "maintenance", 3, -0.012, -0.010, 55, 0],
    ["EQ-0052", "Escavadeira Komatsu PC200", "excavator", "operating", 3, -0.008, -0.003, 61, 36],
    ["EQ-0060", "Escavadeira Hyundai R220", "excavator", "unavailable", 2, 0.004, -0.012, 12, 0],
    ["EQ-0061", "Escavadeira Hyundai R220", "excavator", "operating", 4, 0.001, 0.014, 70, 33],
    ["CB-0102", "Caminhão Basculante VW 31.330", "truck", "operating", 1, 0.007, 0.004, 58, 0],
    ["CB-0103", "Caminhão Basculante VW 31.330", "truck", "operating", 2, 0.016, 0.029, 41, 0],
    ["CB-0104", "Caminhão Basculante Mercedes Axor", "truck", "maintenance", 4, 0.006, 0.019, 30, 0],
    ["PC-0201", "Pá Carregadeira CAT 924", "loader", "operating", 2, 0.003, -0.001, 80, 55],
    ["PC-0202", "Pá Carregadeira CAT 924", "loader", "available", 4, -0.004, 0.011, 95, 0],
    ["CM-0301", "Caminhonete Hilux", "pickup", "operating", 2, -0.015, 0.006, 66, 0],
    ["BB-0401", "Bomba de Sucção 6\"", "pump", "operating", 1, 0.013, -0.011, 50, 0],
    ["BB-0402", "Bomba de Sucção 6\"", "pump", "operating", 3, -0.011, -0.014, 47, 0],
    ["GR-0501", "Gerador 150 kVA", "generator", "operating", 2, 0.0, 0.003, 62, 0],
  ];
  for (const [c, n, t, s, a, dl, dg, f, rate] of E)
    await x("insert into equipment(code,name,type,status,area_id,lat,lng,fuel_pct,rate_th,hours,next_service_h,speed_kmh) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)", [c, n, t, s, a, LAT + dl, LNG + dg, f, rate, 1800 + f * 37 + rate * 5, 250, t === "truck" && s === "operating" ? (c === "CB-0103" ? 34 : 18) : t === "pickup" ? 32 : 0]);

  // Produção dos últimos 30 dias (toneladas de material e gramas de ouro)
  for (let d = -29; d <= 0; d++) {
    if (d % 7 === -3) continue; // dia de parada
    for (const [aid, base] of [[1, 170], [2, 140], [3, 98], [4, 48]] as const) {
      const t = Math.round(base * (0.86 + ((Math.sin(d * 1.7 + aid) + 1) / 2) * 0.28 + (d + 30) * 0.004));
      await x("insert into production(date,area_id,tons,gold_g,created_by) values($1,$2,$3,$4,$5)", [day(d), aid, t, Math.round(t * 0.62 * 10) / 10, "José Ribamar"]);
    }
  }

  const P: [string, string, string, string, string, string, number, number, number, string][] = [
    ["DSL-200", "Diesel S10 — tambor", "Diesel S10 — drum", "200 L", "200 L", "fuel", 1280, 14, 6, "diesel"],
    ["OLE-1540", "Óleo de motor 15W-40", "Engine oil 15W-40", "balde 20 L", "20 L bucket", "lubricant", 790, 3, 5, "oil"],
    ["MAN-3", "Mangueira de sucção 3\"", "Suction hose 3\"", "rolo 30 m", "30 m roll", "parts", 1100, 6, 2, "hose"],
    ["FIL-OL", "Filtro de óleo", "Oil filter", "unidade", "unit", "parts", 160, 22, 8, "filter"],
    ["GRX-18", "Graxa de chassi", "Chassis grease", "balde 18 kg", "18 kg bucket", "lubricant", 590, 4, 2, "grease"],
    ["CAB-12", "Cabo de aço 1/2\"", "Steel cable 1/2\"", "rolo 50 m", "50 m roll", "parts", 1450, 2, 1, "cable"],
    ["ARR-5", "Arroz tipo 1", "Rice type 1", "pacote 5 kg", "5 kg bag", "food", 32, 60, 30, "rice"],
    ["FEI-1", "Feijão", "Beans", "pacote 1 kg", "1 kg bag", "food", 9, 85, 40, "beans"],
    ["LUV-R", "Luva de raspa", "Work gloves", "par", "pair", "ppe", 27, 48, 30, "gloves"],
    ["BOT-B", "Bota de borracha", "Rubber boots", "par", "pair", "ppe", 89, 14, 10, "boots"],
    ["LON-810", "Lona 8×10 m", "Tarp 8×10 m", "unidade", "unit", "camp", 380, 7, 3, "tarp"],
    ["AGU-5", "Água mineral", "Mineral water", "galão 5 L", "5 L jug", "food", 12, 120, 60, "water"],
  ];
  for (const p of P) await x("insert into products(sku,name_pt,name_en,unit_pt,unit_en,category,price,stock,min_stock,art) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)", p);

  const reqs: [string, string, string, string, number, number, [number, number, string | null][]][] = [
    ["REQ-0141", "delivered", "catalog", "Kevin Persaud", 2, 3 * 24 * 60, [[7, 10, null], [12, 20, null]]],
    ["REQ-0142", "pending", "catalog", "José Ribamar", 2, 300, [[1, 2, null], [3, 3, null]]],
    ["REQ-0143", "pending", "photo", "Marcos Pereira", 3, 95, [[2, 1, "1 balde oleo 15w40"], [9, 12, "12 par luva"], [7, 10, "10 arros 5k"]]],
    ["REQ-0140", "approved", "audio", "Ryan Singh", 1, 2 * 24 * 60, [[4, 4, "quatro filtro de oleo"]]],
  ];
  for (const [code, st, src, by, area, ago, items] of reqs) {
    let total = 0;
    for (const [pid, qty] of items) total += qty * P[pid - 1][6];
    const r = await x("insert into purchase_requests(code,status,source,requested_by,area_id,total,created_at,decided_by,decided_at) values($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id", [code, st, src, by, area, total, ts(ago), st === "pending" ? null : "Nathan", st === "pending" ? null : ts(ago - 30)]);
    for (const [pid, qty, raw] of items) await x("insert into purchase_items(request_id,product_id,qty,price,raw_text) values($1,$2,$3,$4,$5)", [r[0].id, pid, qty, P[pid - 1][6], raw]);
  }
  await x("insert into stock_moves(product_id,qty,reason,ref,created_at) values(7,-10,'Entrega de pedido','REQ-0141',$1),(12,-20,'Entrega de pedido','REQ-0141',$1),(1,20,'Compra de fornecedor','NF 18.442',$2)", [ts(2 * 24 * 60), ts(6 * 24 * 60)]);

  // Financeiro do mês
  const F: [number, string, string, string, number][] = [
    [-26, "revenue", "Venda de ouro", "Venda de ouro · 310 g", 173600],
    [-19, "revenue", "Venda de ouro", "Venda de ouro · 285 g", 159600],
    [-6, "revenue", "Venda de ouro", "Venda de ouro · 275 g", 154120],
    [-25, "expense", "Combustível", "Diesel S10 · 20 tambores", 25600],
    [-12, "expense", "Combustível", "Diesel S10 · 30 tambores", 38400],
    [-20, "expense", "Folha", "Adiantamentos e diárias", 61200],
    [-2, "expense", "Folha", "Fechamento de diárias", 48700],
    [-15, "expense", "Alimentação", "Rancho quinzenal", 21400],
    [-3, "expense", "Alimentação", "Rancho quinzenal", 19850],
    [-10, "expense", "Peças e manutenção", "Revisão escavadeira EQ-0051", 34600],
    [-8, "expense", "Peças e manutenção", "Mangueiras e filtros", 12900],
    [-14, "expense", "Logística", "Frete balsa Manaus", 28300],
    [-5, "expense", "Outros", "Taxas e licenças", 21500],
  ];
  for (const [d, k, c, ds, a] of F) await x("insert into finance(date,kind,category,description,amount) values($1,$2,$3,$4,$5)", [day(d), k, c, ds, a]);

  const ev: [number, string, string, string][] = [
    [8, "warn", "Manutenção preventiva — Escavadeira CAT 320D", "Preventive maintenance — CAT 320D excavator"],
    [70, "ok", "Equipamento retornou da área de lavra", "Machine returned from the mining area"],
    [140, "ok", "Produção acima da meta (+12%)", "Production above target (+12%)"],
    [195, "danger", "Caminhão CB-0103 fora da rota", "Truck CB-0103 off route"],
    [330, "info", "Nova equipe alocada na Frente Norte", "New crew assigned to North Front"],
  ];
  for (const [m, l, pt, en] of ev) await x("insert into events(ts,level,text_pt,text_en) values($1,$2,$3,$4)", [ts(m), l, pt, en]);

  const M: [number, string, string, string, string][] = [
    [96, "José Ribamar", "in", "audio", "🎤 Áudio (0:09): \"Preciso de dois tambor de diesel e três mangueira de três polegada pra frente central.\""],
    [95, "José Ribamar", "out", "text", "Entendi seu pedido: 2× Diesel S10 — tambor, 3× Mangueira de sucção 3\". Pedido REQ-0142 enviado para aprovação."],
    [94, "Nathan", "out", "text", "🔔 Aprovação pendente: REQ-0142 · Frente Central · R$ 5.860,00"],
    [60, "Marcos Pereira", "in", "photo", "📷 Foto da lista de compras"],
    [59, "Marcos Pereira", "out", "text", "Li sua lista: 1× Óleo 15W-40, 12× Luva de raspa, 10× Arroz 5 kg. Pedido REQ-0143 enviado."],
    [10, "Nathan", "out", "text", "📊 Resumo do dia: Produção 482 t · Ouro 299 g · Diesel 1.240 L · 3 alertas ativos."],
  ];
  for (const [m, c, d, k, b] of M) await x("insert into messages(ts,contact,direction,body,kind) values($1,$2,$3,$4,$5)", [ts(m), c, d, b, k]);
}
