// Esquema do banco. Executado automaticamente na primeira conexão (CREATE IF NOT EXISTS),
// tanto no PGlite local quanto no PostgreSQL do Supabase.
export const SCHEMA = `
create table if not exists settings (key text primary key, value text not null);

create table if not exists users (
  id serial primary key,
  name text not null,
  email text not null unique,
  password_hash text not null,
  role text not null check (role in ('owner','manager','foreman','warehouse')),
  created_at text not null default to_char(now(),'YYYY-MM-DD"T"HH24:MI:SS')
);

create table if not exists areas (
  id serial primary key,
  name text not null,
  thumb text,
  target_t double precision not null default 100,
  lat double precision, lng double precision
);

create table if not exists workers (
  id serial primary key,
  code text not null unique,
  name text not null,
  nationality text not null default 'BR',
  job text not null,
  area_id int references areas(id),
  admission text not null,
  pay_scheme text not null default 'daily' check (pay_scheme in ('percent','daily','monthly')),
  pay_value double precision not null default 0,
  phone text,
  active boolean not null default true
);

create table if not exists documents (
  id serial primary key,
  worker_id int not null references workers(id) on delete cascade,
  type text not null,
  number text,
  expires_on text not null
);

create table if not exists ledger (
  id serial primary key,
  worker_id int not null references workers(id) on delete cascade,
  date text not null,
  description text not null,
  amount double precision not null
);

create table if not exists ptw (
  id serial primary key,
  code text not null unique,
  activity text not null,
  area_id int references areas(id),
  status text not null default 'pending' check (status in ('pending','approved','in_progress','closed','rejected')),
  valid_until text not null,
  requested_by text,
  approved_by text,
  created_at text not null default to_char(now(),'YYYY-MM-DD')
);

create table if not exists equipment (
  id serial primary key,
  code text not null unique,
  name text not null,
  type text not null,
  status text not null default 'operating' check (status in ('operating','maintenance','unavailable','available')),
  area_id int references areas(id),
  lat double precision, lng double precision,
  fuel_pct int not null default 80,
  rate_th double precision not null default 0,
  hours double precision not null default 0,
  next_service_h double precision not null default 500,
  speed_kmh double precision not null default 0
);

create table if not exists production (
  id serial primary key,
  date text not null,
  area_id int references areas(id),
  tons double precision not null,
  gold_g double precision not null default 0,
  notes text,
  created_by text
);

create table if not exists products (
  id serial primary key,
  sku text not null unique,
  name_pt text not null, name_en text not null,
  unit_pt text not null, unit_en text not null,
  category text not null,
  price double precision not null,
  stock double precision not null default 0,
  min_stock double precision not null default 0,
  art text not null
);

create table if not exists purchase_requests (
  id serial primary key,
  code text not null unique,
  status text not null default 'pending' check (status in ('pending','approved','rejected','delivered')),
  source text not null default 'catalog',
  requested_by text not null,
  area_id int references areas(id),
  notes text,
  total double precision not null default 0,
  created_at text not null,
  decided_by text,
  decided_at text
);

create table if not exists purchase_items (
  id serial primary key,
  request_id int not null references purchase_requests(id) on delete cascade,
  product_id int not null references products(id),
  qty double precision not null,
  price double precision not null,
  raw_text text
);

create table if not exists stock_moves (
  id serial primary key,
  product_id int not null references products(id),
  qty double precision not null,
  reason text not null,
  ref text,
  created_at text not null
);

create table if not exists finance (
  id serial primary key,
  date text not null,
  kind text not null check (kind in ('revenue','expense')),
  category text not null,
  description text not null,
  amount double precision not null
);

create table if not exists events (
  id serial primary key,
  ts text not null,
  level text not null default 'info',
  text_pt text not null,
  text_en text not null
);

create table if not exists messages (
  id serial primary key,
  ts text not null,
  contact text not null,
  direction text not null check (direction in ('in','out')),
  body text not null,
  kind text not null default 'text'
);
`;
