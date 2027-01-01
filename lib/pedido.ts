import { euros, type Ajustes, type Producto } from './tipos'

export type Linea = { slug: string; nombre: string; precio: number | null; color?: string; texto?: string; n: number }

export const whatsapp = (a: Pick<Ajustes, 'whatsapp'>, mensaje: string) => `https://wa.me/${a.whatsapp}?text=${encodeURIComponent(mensaje)}`

/** A dónde lleva el botón si no es a WhatsApp: el enlace del producto o, si no tiene, el general de la tienda. */
export const enlaceAjeno = (p: Pick<Producto, 'enlace'>, a: Pick<Ajustes, 'enlace'>) => p.enlace || a.enlace

export function mensaje(lineas: Linea[], sitio: string, regalo = false) {
  const cosas = lineas.map((l) => [
    `${l.n} x ${l.nombre}${l.precio === null ? '' : ` (${euros(l.precio)}${l.n > 1 ? ' cada uno' : ''})`}`,
    l.color && `Color: ${l.color}`, l.texto && `Texto: ${l.texto}`, `${sitio}/producto/${l.slug}`,
  ].filter(Boolean).join('\n'))
  return `Hola, YEL3D. Quiero pedir:\n\n${cosas.join('\n\n')}${regalo ? '\n\nEs para regalar.' : ''}`
}
