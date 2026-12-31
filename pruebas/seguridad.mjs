// Ataques contra la COPIA LOCAL con base de pruebas. Nunca contra la web real.
//   URL=http://localhost:3300 node pruebas/seguridad.mjs
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { conectar, urlBase } from '../lib/conexion.mjs'

const U = process.env.URL ?? 'http://localhost:3000'
if (!/localhost|127\.0\.0\.1/.test(U)) throw new Error('Solo contra la copia local.')
const sql = conectar(urlBase(), { max: 1 })
let n = 0
const ok = (t) => console.log(`${++n}. ${t}`)
const contar = async () => JSON.stringify(await sql`select (select count(*) from yel3d.productos) as p, (select count(*) from yel3d.categorias) as c, (select count(*) from yel3d.fotos) as f, (select count(*) from yel3d.usuarios) as u, (select md5(datos::text) from yel3d.ajustes) as a, (select md5(string_agg(t::text, '')) from (select * from yel3d.productos order by id) t) as pp`)

// Cabeceras
for (const r of ['/', '/tienda', '/entrar', '/producto/pop-it']) {
  const h = (await fetch(U + r)).headers
  assert.match(h.get('content-security-policy'), /frame-ancestors 'none'/); assert.equal(h.get('x-frame-options'), 'DENY'); assert.equal(h.get('x-content-type-options'), 'nosniff'); assert.ok(h.get('strict-transport-security')); assert.equal(h.get('x-powered-by'), null)
}
ok('Cabeceras de seguridad en todas las páginas')
for (const r of ['/panel', '/panel?x=1', '/PANEL']) { const x = await fetch(U + r, { redirect: 'manual' }), t = await x.text(); assert.ok(!t.includes('Datos legales') && !t.includes('Añadir un producto'), r) }
ok('El panel no enseña nada sin sesión')

// Todas las acciones del servidor, llamadas a pelo sin sesión y con una cookie inventada
const ids = new Set()
for (const f of readdirSync('.next/static', { recursive: true })) if (String(f).endsWith('.js')) for (const m of readFileSync(`.next/static/${f}`, 'utf8').matchAll(/"([0-9a-f]{42})"/g)) ids.add(m[1])
assert.ok(ids.size >= 9, `acciones encontradas: ${ids.size}`)
const antes = await contar(), [p] = await sql`select * from yel3d.productos limit 1`, [a] = await sql`select datos from yel3d.ajustes`
const { slug, orden, cambiado, ...prod } = p
const cargas = [[prod.id], [{ ...prod, nombre: 'HACKEADO' }], [{ ...a.datos, whatsapp: '34600000000' }], ['productos', [prod.id]], [{ id: prod.categoria_id, nombre: 'HACKEADO', frase: '' }], ['x'.repeat(12), 'y'.repeat(12)]]
for (const id of ids) for (const c of cargas) for (const cookie of ['', `yel3d=${'A'.repeat(43)}; __Host-yel3d=${'A'.repeat(43)}`, "yel3d=' or 1=1 --"])
  await fetch(`${U}/entrar`, { method: 'POST', redirect: 'manual', headers: { 'Next-Action': id, 'Content-Type': 'text/plain;charset=UTF-8', Origin: U, ...(cookie && { cookie }) }, body: JSON.stringify(c) })
assert.equal(await contar(), antes); ok(`${ids.size} acciones sin sesión: nadie cambia nada`)

// Otra web no puede usar la sesión de Eva
const [id] = ids
assert.ok((await fetch(`${U}/entrar`, { method: 'POST', headers: { 'Next-Action': id, 'Content-Type': 'text/plain', Origin: 'https://mala.example' }, body: '[]' })).status >= 400); ok('Las peticiones desde otra web se rechazan')

for (const r of ['/foto/../../.env', '/foto/%2e%2e%2f.env', "/foto/1'or'1", '/.env', '/.git/config', '/bd/esquema.mjs', '/package.json', '/producto/%00', "/producto/'%20or%201=1--", '/producto/__proto__']) assert.ok((await fetch(U + r)).status >= 400, r)
ok('No se sirven archivos internos ni direcciones raras')
assert.equal((await fetch(`${U}/instalar`)).status, 404); ok('La instalación desaparece cuando ya hay usuaria')

const col = await sql`select usuario, clave from yel3d.usuarios`
assert.ok(col.every((u) => /^[\w-]{22}\.[\w-]{43}$/.test(u.clave))); assert.ok((await sql`select token from yel3d.sesiones`).every((s) => /^[0-9a-f]{64}$/.test(s.token))); ok('Contraseñas y sesiones guardadas con huella')
const paginas = await Promise.all(['/', '/tienda', '/entrar', '/producto/pop-it'].map(async (r) => (await fetch(U + r)).text()))
assert.ok(paginas.every((t) => !/postgres:|DATABASE|ADMIN_|scrypt/.test(t))); ok('Sin secretos en el HTML')
await sql.end()
