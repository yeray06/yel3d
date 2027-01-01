import 'server-only'
import type { Sql } from 'postgres'
import { cache } from 'react'
import { ponerAlDia } from '@/bd/esquema.mjs'
import { AJUSTES, CATEGORIAS, PRODUCTOS } from '@/bd/semilla.mjs'
import { conectar, urlBase } from './conexion.mjs'
import type { Ajustes, Categoria, Producto, Tienda } from './tipos'

const g = globalThis as unknown as { _sql?: Sql; _lista?: Promise<void> }
export const hayBase = () => !!urlBase()
export function bd(): Sql {
  if (!hayBase()) throw new Error('Falta conectar la base de datos (DATABASE_URL).')
  return (g._sql ??= conectar(urlBase()))
}
/** Espera a que las tablas existan. Solo consulta una vez por proceso. */
export const baseLista = () => (g._lista ??= ponerAlDia(bd()).catch((e) => { g._lista = undefined; throw e }))

/** Todo lo de la tienda. Sin base de datos enseña el catálogo de partida, para que la web nunca salga vacía. */
export const leerTienda = cache(async (): Promise<Tienda> => {
  if (!hayBase()) return { ajustes: AJUSTES, categorias: CATEGORIAS, productos: PRODUCTOS }
  await baseLista()
  const sql = bd()
  const [[a], categorias, productos] = await Promise.all([
    sql<{ datos: Ajustes }[]>`select datos from yel3d.ajustes`,
    sql<Categoria[]>`select id, slug, nombre, frase from yel3d.categorias order by orden, nombre`,
    sql<Producto[]>`select id, slug, nombre, categoria_id, descripcion, precio, desde, fotos, colores, texto, medidas, material, enlace, boton, destacado, etiqueta, para, visible, agotado from yel3d.productos order by orden, nombre`,
  ])
  return { ajustes: { ...AJUSTES, ...a.datos }, categorias: categorias.map((c) => ({ ...c })), productos: productos.map((p) => ({ ...p })) }
})

/** Lo que ve el público: sin productos ocultos ni categorías vacías. */
export const escaparate = cache(async (): Promise<Tienda> => {
  const t = await leerTienda()
  const productos = t.productos.filter((p) => p.visible)
  return { ...t, productos, categorias: t.categorias.filter((c) => productos.some((p) => p.categoria_id === c.id)) }
})
