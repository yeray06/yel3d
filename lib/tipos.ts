export type Categoria = { id: string; slug: string; nombre: string; frase: string }
export type Producto = {
  id: string; slug: string; nombre: string; categoria_id: string; descripcion: string; precio: number | null; desde: boolean
  fotos: string[]; colores: string[]; texto: boolean; medidas: string; material: string; enlace: string; boton: string
  destacado: boolean; etiqueta: string; para: string[]; visible: boolean; agotado: boolean
}
/** Opinión de un cliente, copiada por Eva. */
export type Resena = { nombre: string; texto: string; pieza: string }
/** Lo que toca vender ahora: San Valentín, Navidad… Desaparece sola al pasar la fecha. */
export type Campana = { titulo: string; texto: string; boton: string; enlace: string; hasta: string }
export type Color = { n: string; c: string }
export type Ajustes = {
  whatsapp: string; correo: string; instagram: string; tiktok: string; facebook: string; enlace: string; aviso: string; plazo: string
  sobre: string; cifras: string; opiniones: string; titular: string; nif: string; domicilio: string; emojis: string; envio: string; campana: Campana; resenas: Resena[]; colores: Color[]
}
export type Tienda = { ajustes: Ajustes; categorias: Categoria[]; productos: Producto[] }
export type Resultado<T = object> = ({ ok: true } & T) | { ok: false; error: string }

export const euros = (c: number) => (c / 100).toLocaleString('es-ES', { style: 'currency', currency: 'EUR', useGrouping: false })
export const precioDe = (p: Pick<Producto, 'precio' | 'desde'>) => (p.precio === null ? 'Precio a consultar' : `${p.desde ? 'Desde ' : ''}${euros(p.precio)}`)
/** Dirección de una foto: la grande o la pequeña de las listas. */
export const urlFoto = (f: string, chica = false) => (f.startsWith('/') ? (chica ? f.replace(/\.webp$/, '-m.webp') : f) : `/foto/${f}${chica ? '-m' : ''}`)
export const telefono = (w: string) => w.replace(/^34(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3')

export const ETIQUETAS = ['', 'Nuevo', 'Más pedido', 'Edición limitada']
/** «¿Para quién es?»: cada una es una página con los productos que Eva marque. */
export const PARA = [
  { id: 'pareja', nombre: 'Tu pareja', emoji: '💗', titulo: 'Regalos para tu pareja', frase: 'Con su nombre, vuestra fecha o esa frase que solo entendéis los dos.' },
  { id: 'gamers', nombre: 'Gamers', emoji: '🎮', titulo: 'Regalos para gamers', frase: 'Para que el mando y los cascos dejen de vivir encima de la mesa.' },
  { id: 'coleccionistas', nombre: 'Coleccionistas', emoji: '🧸', titulo: 'Regalos para coleccionistas', frase: 'Baldas, vitrinas y figuras para quien ya no sabe dónde poner la siguiente.' },
  { id: 'casa-nueva', nombre: 'Casa nueva', emoji: '🪴', titulo: 'Regalos para estrenar casa', frase: 'Detalles pequeños que se usan todos los días, en el color de su salón.' },
  { id: 'familia', nombre: 'La familia', emoji: '🎁', titulo: 'Regalos para la familia', frase: 'Para padres, abuelas y hermanos que dicen que no quieren nada.' },
  { id: 'oficina', nombre: 'La oficina', emoji: '📎', titulo: 'Regalos para la oficina', frase: 'Orden para la mesa y algo para las manos en las reuniones largas.' },
]
export const separarEmojis = (t: string) => [...new Intl.Segmenter('es', { granularity: 'grapheme' }).segment(t.replace(/\s/g, ''))].map((x) => x.segment).slice(0, 16)
