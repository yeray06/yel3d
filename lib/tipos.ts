export type Categoria = { id: string; slug: string; nombre: string; frase: string }
export type Producto = {
  id: string; slug: string; nombre: string; categoria_id: string; descripcion: string; precio: number | null; desde: boolean
  fotos: string[]; colores: string[]; texto: boolean; medidas: string; material: string; enlace: string; boton: string
  destacado: boolean; visible: boolean; agotado: boolean
}
export type Color = { n: string; c: string }
export type Ajustes = {
  whatsapp: string; correo: string; instagram: string; tiktok: string; facebook: string; enlace: string; aviso: string; plazo: string
  sobre: string; cifras: string; opiniones: string; titular: string; nif: string; domicilio: string; colores: Color[]
}
export type Tienda = { ajustes: Ajustes; categorias: Categoria[]; productos: Producto[] }
export type Resultado<T = object> = ({ ok: true } & T) | { ok: false; error: string }

export const euros = (c: number) => (c / 100).toLocaleString('es-ES', { style: 'currency', currency: 'EUR', useGrouping: false })
export const precioDe = (p: Pick<Producto, 'precio' | 'desde'>) => (p.precio === null ? 'Precio a consultar' : `${p.desde ? 'Desde ' : ''}${euros(p.precio)}`)
/** Dirección de una foto: la grande o la pequeña de las listas. */
export const urlFoto = (f: string, chica = false) => (f.startsWith('/') ? (chica ? f.replace(/\.webp$/, '-m.webp') : f) : `/foto/${f}${chica ? '-m' : ''}`)
export const telefono = (w: string) => w.replace(/^34(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3')
