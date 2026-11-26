# ERP Garimpo · Salayeta Tech

Sistema de gestão para operação de garimpo: produção, equipamentos e frota com mapa satélite, mão de obra com documentação e permissões de trabalho (PTW), pedidos de compra (catálogo, foto e áudio com IA), almoxarifado, financeiro e integração com WhatsApp. Interface em **português e inglês**.

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL (Supabase) · Leaflet (mapa satélite Esri).

---

## Publicar a prévia (Vercel + Supabase) — cerca de 10 minutos

### 1. Banco de dados no Supabase
1. Crie uma conta em [supabase.com](https://supabase.com) e clique em **New project** (região: *South America (São Paulo)*).
2. Defina uma senha para o banco e anote.
3. Quando o projeto abrir, clique em **Connect** (topo da página) → aba **Connection string** → **Transaction pooler**.
4. Copie a URL. Ela tem este formato:
   `postgresql://postgres.xxxx:[SUA-SENHA]@aws-0-sa-east-1.pooler.supabase.com:6543/postgres`
   Troque `[SUA-SENHA]` pela senha do passo 2.

As tabelas e os dados de demonstração são criados **automaticamente** no primeiro acesso. Não é preciso rodar nenhum SQL.

### 2. Site na Vercel
1. Crie uma conta em [vercel.com](https://vercel.com) entrando com o GitHub.
2. **Add New → Project** → importe o repositório `erp-garimpo`.
3. Em **Environment Variables**, adicione:

| Nome | Valor |
| --- | --- |
| `DATABASE_URL` | a URL do Supabase (passo 1.4) |
| `SESSION_SECRET` | qualquer texto longo e aleatório (ex.: 40 letras e números) |

4. Clique em **Deploy**. Ao terminar, abra `https://SEU-SITE.vercel.app/api/health` uma vez: ele cria e popula o banco e deve responder `"ok": true`.
5. Pronto. Envie o link `https://SEU-SITE.vercel.app` ao cliente.

### Acessos de demonstração (senha `demo123`)
| Perfil | E-mail | O que pode fazer |
| --- | --- | --- |
| Dono | dono@erpgarimpo.com | tudo, aprova pedidos e PTWs |
| Gerente | gerente@erpgarimpo.com | tudo, aprova pedidos e PTWs |
| Encarregado | encarregado@erpgarimpo.com | faz pedidos, lança produção, solicita PTW |
| Almoxarife | almoxarife@erpgarimpo.com | estoque e entrega de pedidos |

Na tela de login há botões de acesso rápido para cada perfil.

---

## Rodar localmente
```bash
npm install
npm run dev
```
Abra http://localhost:3000. Sem `DATABASE_URL`, o sistema usa um PostgreSQL embutido (PGlite), salvo em `./.data`. Para começar do zero, apague a pasta `.data`.

## Modo demonstração
Por padrão os dados de exemplo "andam" junto com o calendário: a cada dia que passa, as datas são deslocadas para que a prévia mostre sempre produção de hoje, vencimentos próximos etc. Para uso real, defina `DEMO_MODE=false`.

Na prévia, a leitura de foto/áudio por IA, as mensagens de WhatsApp e as posições de GPS são **simuladas**. Na versão final entram a IA real (OpenAI/Anthropic), a API oficial do WhatsApp e os rastreadores dos veículos.

## Configurações úteis
Em **Configurações** (perfil Dono/Gerente): nome da operação, localização exibida, moeda (R$, G$ ou US$), preço do ouro por grama e **centro do mapa** (latitude/longitude do garimpo).

## Estrutura
```
src/app/(app)/        páginas do sistema (dashboard, producao, equipamentos, frota,
                      mao-de-obra, documentacao, ptw, compras, almoxarifado,
                      financeiro, whatsapp, configuracoes)
src/app/actions.ts    todas as gravações (server actions)
src/lib/schema.ts     tabelas do banco
src/lib/seed.ts       dados de demonstração
src/lib/i18n.ts       textos em português e inglês
src/components/       layout, mapa, gráficos e componentes visuais
```

---
© Salayeta Tech · CNPJ 61.935.898/0001-84
