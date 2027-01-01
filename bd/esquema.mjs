import { createHash } from 'node:crypto'
import { AJUSTES, CATEGORIAS, PRODUCTOS } from './semilla.mjs'

// Se repite cada vez que cambia: todo tiene que poder ejecutarse dos veces sin romper nada.
export const ESQUEMA = `
create schema if not exists yel3d;

create table if not exists yel3d.ajustes (
  id int primary key default 1 check (id = 1),
  datos jsonb not null
);
create table if not exists yel3d.usuarios (
  id uuid primary key default gen_random_uuid(),
  usuario text not null unique,
  clave text not null,
  rol text not null default 'admin' check (rol = 'admin'),
  creado timestamptz not null default now()
);
create table if not exists yel3d.sesiones (
  token text primary key,
  usuario_id uuid not null references yel3d.usuarios(id) on delete cascade,
  caduca timestamptz not null
);
create table if not exists yel3d.intentos (
  clave text not null,
  momento timestamptz not null default now()
);
create index if not exists intentos_clave on yel3d.intentos (clave, momento);
create table if not exists yel3d.fotos (
  id uuid primary key default gen_random_uuid(),
  datos bytea not null,
  mini bytea,
  creado timestamptz not null default now()
);
create table if not exists yel3d.categorias (
  id uuid primary key,
  slug text not null unique,
  nombre text not null,
  frase text not null default '',
  orden int not null default 0
);
create table if not exists yel3d.productos (
  id uuid primary key,
  slug text not null unique,
  nombre text not null,
  categoria_id uuid not null references yel3d.categorias(id) on delete restrict,
  descripcion text not null default '',
  -- En céntimos. null = a consultar
  precio int,
  desde boolean not null default false,
  -- ID de yel3d.fotos o ruta de una foto de public/fotos
  fotos text[] not null default '{}',
  colores text[] not null default '{}',
  texto boolean not null default false,
  medidas text not null default '',
  material text not null default '',
  -- Vacío = el destino general de la tienda
  enlace text not null default '',
  boton text not null default '',
  destacado boolean not null default false,
  visible boolean not null default true,
  agotado boolean not null default false,
  orden int not null default 0,
  cambiado timestamptz not null default now()
);

-- 1 ene 2027: cartelito de la foto y «¿para quién es?»
alter table yel3d.productos add column if not exists etiqueta text not null default '';
alter table yel3d.productos add column if not exists para text[] not null default '{}';

alter table yel3d.ajustes enable row level security;
alter table yel3d.usuarios enable row level security;
alter table yel3d.sesiones enable row level security;
alter table yel3d.intentos enable row level security;
alter table yel3d.fotos enable row level security;
alter table yel3d.categorias enable row level security;
alter table yel3d.productos enable row level security;
`
export const VERSION = createHash('sha256').update(ESQUEMA).digest('hex').slice(0, 16)

/** Crea o pone al día las tablas si hace falta, y llena la tienda la primera vez. Varios procesos a la vez no se pisan. */
export async function ponerAlDia(sql) {
  const mirar = (s) => s`select obj_description(oid, 'pg_namespace') as v from pg_namespace where nspname = 'yel3d'`
  if ((await mirar(sql))[0]?.v === VERSION) return
  await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(7202614)`
    if ((await mirar(tx))[0]?.v === VERSION) return
    const [vieja] = await tx`select not exists (select 1 from information_schema.columns where table_schema = 'yel3d' and table_name = 'productos' and column_name = 'para') as falta`
    await tx.unsafe(ESQUEMA + `;comment on schema yel3d is '${VERSION}'`).simple()
    if ((await tx`select 1 from yel3d.ajustes`).length) {
      // La tienda ya existía: rellena «para quién es» en las piezas de partida, una sola vez.
      if (vieja.falta) for (const p of PRODUCTOS) await tx`update yel3d.productos set para = ${p.para} where id = ${p.id}`
      return
    }
    await tx`insert into yel3d.ajustes (datos) values (${tx.json(AJUSTES)})`
    await tx`insert into yel3d.categorias ${tx(CATEGORIAS.map((c, orden) => ({ ...c, orden })))}`
    await tx`insert into yel3d.productos ${tx(PRODUCTOS.map((p, orden) => ({ ...p, orden })))}`
  })
}
