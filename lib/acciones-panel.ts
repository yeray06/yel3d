'use server'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { bd } from './bd'
import { cifrarClave, comprobarClave } from './clave.mjs'
import { eAjustes, eCategoria, eProducto, uuid } from './esquemas'
import { tipoImagen } from './imagen'
import { pasarse } from './limite'
import { GALLETA, huella, usuarioActual } from './sesion'
import { hacerSlug } from './slug'
import type { Ajustes, Categoria, Producto, Resultado } from './tipos'

const SIN_PERMISO = { ok: false as const, error: 'Tu sesión ha caducado. Vuelve a entrar.' }
const fallo = (error: string) => ({ ok: false as const, error })

/** Comprueba quién es, valida, guarda y rehace la web pública. */
async function editar<S extends z.ZodType>(esquema: S, datos: unknown, hacer: (d: z.infer<S>) => Promise<string | void>): Promise<Resultado> {
  if (!(await usuarioActual())) return SIN_PERMISO
  const v = esquema.safeParse(datos)
  if (!v.success) return fallo(v.error.issues[0]?.message ?? 'Hay algún dato que no es válido.')
  try {
    const error = await hacer(v.data)
    if (error) return fallo(error)
    revalidatePath('/', 'layout')
    return { ok: true }
  } catch (e) {
    console.error(e)
    return fallo('No se ha podido guardar. Inténtalo otra vez.')
  }
}
/** Dirección libre para un nombre: si ya está cogida, le pone un número detrás. */
async function libre(tabla: 'productos' | 'categorias', nombre: string) {
  const base = hacerSlug(nombre) || 'producto'
  const usados = new Set((await bd()`select slug from ${bd()('yel3d.' + tabla)} where slug like ${base + '%'}`).map((x) => x.slug))
  let s = base
  for (let i = 2; usados.has(s); i++) s = `${base}-${i}`
  return s
}

export const guardarProducto = async (producto: Omit<Producto, 'slug'>) => editar(eProducto, producto, async (p) => {
  const sql = bd()
  if (!(await sql`select 1 from yel3d.categorias where id = ${p.categoria_id}`).length) return 'Esa categoría ya no existe. Recarga la página.'
  const propias = p.fotos.filter((f) => !f.startsWith('/'))
  if (propias.length && (await sql`select id from yel3d.fotos where id in ${sql(propias)}`).length !== new Set(propias).size) return 'Alguna foto no se subió bien. Súbela otra vez.'
  const [ya] = await sql`select 1 from yel3d.productos where id = ${p.id}`
  // La dirección no cambia al cambiar el nombre: así los enlaces que ya se han compartido siguen valiendo.
  if (ya) { await sql`update yel3d.productos set ${sql(p)}, cambiado = now() where id = ${p.id}`; return }
  if ((await sql`select count(*)::int as n from yel3d.productos`)[0].n >= 500) return 'Has llegado al máximo de 500 productos.'
  await sql`insert into yel3d.productos ${sql({ ...p, slug: await libre('productos', p.nombre) })}`
  // Lo nuevo sale lo primero.
  await sql`update yel3d.productos set orden = (select coalesce(min(orden), 0) - 1 from yel3d.productos) where id = ${p.id}`
})
export const borrarProducto = async (id: string) => editar(uuid, id, async (x) => { await bd()`delete from yel3d.productos where id = ${x}` })

export const guardarCategoria = async (categoria: Omit<Categoria, 'slug'>) => editar(eCategoria, categoria, async (c) => {
  const sql = bd()
  if ((await sql`update yel3d.categorias set nombre = ${c.nombre}, frase = ${c.frase} where id = ${c.id} returning 1`).length) return
  if ((await sql`select count(*)::int as n from yel3d.categorias`)[0].n >= 30) return 'Has llegado al máximo de 30 categorías.'
  await sql`insert into yel3d.categorias (id, slug, nombre, frase, orden) values (${c.id}, ${await libre('categorias', c.nombre)}, ${c.nombre}, ${c.frase}, (select coalesce(max(orden), 0) + 1 from yel3d.categorias))`
})
export const borrarCategoria = async (id: string) => editar(uuid, id, async (x) => {
  if ((await bd()`select 1 from yel3d.productos where categoria_id = ${x} limit 1`).length) return 'Esta categoría tiene productos. Muévelos a otra antes de borrarla.'
  await bd()`delete from yel3d.categorias where id = ${x}`
})
export const ordenar = async (que: 'categorias' | 'productos', lista: string[]) => editar(z.object({ que: z.enum(['categorias', 'productos']), lista: z.array(uuid).max(600) }), { que, lista }, async (d) => {
  const sql = bd()
  await sql`update ${sql('yel3d.' + d.que)} t set orden = x.o from unnest(${d.lista}::uuid[]) with ordinality as x(id, o) where t.id = x.id`
})
export const guardarAjustes = async (ajustes: Ajustes) => editar(eAjustes, ajustes, async (a) => { await bd()`update yel3d.ajustes set datos = ${bd().json(a)}` })

export async function subirFoto(form: FormData): Promise<Resultado<{ id: string }>> {
  if (!(await usuarioActual())) return SIN_PERMISO
  const f = form.get('foto'), m = form.get('mini')
  if (!(f instanceof File) || f.size > 2_000_000) return fallo('La foto pesa demasiado. Prueba con otra.')
  const datos = Buffer.from(await f.arrayBuffer())
  if (!tipoImagen(datos)) return fallo('Ese archivo no es una foto JPG, PNG o WebP.')
  const chica = m instanceof File && m.size < 200_000 ? Buffer.from(await m.arrayBuffer()) : null
  try {
    const sql = bd()
    // Limpia las que se subieron y ya no usa ningún producto.
    await sql`delete from yel3d.fotos f where f.creado < now() - interval '1 day' and not exists (select 1 from yel3d.productos p where f.id::text = any(p.fotos))`
    if ((await sql`select count(*)::int as n from yel3d.fotos`)[0].n >= 1200) return fallo('Has llegado al máximo de fotos. Borra productos que ya no vendas.')
    const [r] = await sql`insert into yel3d.fotos (datos, mini) values (${datos}, ${chica && tipoImagen(chica) ? chica : null}) returning id`
    return { ok: true, id: r.id as string }
  } catch (e) {
    console.error(e)
    return fallo('No se ha podido subir la foto. Inténtalo otra vez.')
  }
}

export async function cambiarMiClave(actual: string, nueva: string): Promise<Resultado> {
  const u = await usuarioActual()
  if (!u) return SIN_PERMISO
  if (typeof actual !== 'string' || typeof nueva !== 'string' || nueva.length < 10 || nueva.length > 200) return fallo('La contraseña nueva necesita al menos 10 caracteres.')
  if (await pasarse(`m:${u.id}`, 8)) return fallo('Demasiados intentos. Espera 15 minutos y vuelve a probar.')
  const sql = bd()
  const [f] = await sql`select clave from yel3d.usuarios where id = ${u.id}`
  if (actual.length > 200 || !(await comprobarClave(actual, f.clave))) return fallo('La contraseña actual no es esa.')
  await sql`update yel3d.usuarios set clave = ${await cifrarClave(nueva)} where id = ${u.id}`
  // Cierra la sesión en los demás móviles y ordenadores.
  await sql`delete from yel3d.sesiones where usuario_id = ${u.id} and token <> ${huella((await cookies()).get(GALLETA)?.value ?? '')}`
  return { ok: true }
}
