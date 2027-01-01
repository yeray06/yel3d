import { z } from 'zod'
import { ETIQUETAS, PARA } from './tipos'

const texto = (max: number, nombre: string) => z.string().trim().max(max, `${nombre}: como mucho ${max} caracteres.`)
export const uuid = z.string().regex(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, 'Identificador no válido.')
/** Solo https: así nadie cuela «javascript:» en un botón. */
const enlace = (nombre: string) => z.string().trim().max(500).refine((t) => {
  if (!t) return true
  try { const u = new URL(t); return u.protocol === 'https:' && u.hostname.includes('.') && !u.username } catch { return false }
}, `${nombre}: tiene que ser un enlace completo que empiece por https://`)

export const eCategoria = z.object({ id: uuid, nombre: texto(40, 'Nombre').min(2, 'Ponle un nombre a la categoría.'), frase: texto(140, 'Frase') })
export const eProducto = z.object({
  id: uuid, nombre: texto(80, 'Nombre').min(2, 'Ponle un nombre al producto.'), categoria_id: uuid, descripcion: texto(1200, 'Descripción'),
  precio: z.number('Ese precio no es válido.').int().min(0).max(9_999_99, 'Ese precio es demasiado alto.').nullable(), desde: z.boolean(),
  fotos: z.array(z.union([uuid, z.string().regex(/^\/fotos\/[a-z0-9-]+\.webp$/)])).max(8, 'Como mucho 8 fotos.'),
  colores: z.array(texto(30, 'Color')).max(40), texto: z.boolean(), medidas: texto(80, 'Medidas'), material: texto(80, 'Material'),
  enlace: enlace('Enlace del botón'), boton: texto(30, 'Texto del botón'), destacado: z.boolean(), etiqueta: z.enum(ETIQUETAS as [string, ...string[]]), para: z.array(z.enum(PARA.map((p) => p.id) as [string, ...string[]])).max(PARA.length), visible: z.boolean(), agotado: z.boolean(),
})
export const eAjustes = z.object({
  whatsapp: z.string().transform((t) => t.replace(/[\s+()-]/g, '').replace(/^00/, '').replace(/^([67]\d{8})$/, '34$1')).pipe(z.string().regex(/^\d{9,15}$/, 'WhatsApp: escribe el número entero, por ejemplo 647 893 973.')),
  correo: z.email('El correo no es válido.').max(120), instagram: enlace('Instagram'), tiktok: enlace('TikTok'), facebook: enlace('Facebook'),
  enlace: enlace('Enlace general'), aviso: texto(140, 'Aviso'), plazo: texto(60, 'Plazo'), sobre: texto(900, 'Sobre ti'), cifras: texto(200, 'Cifras'), opiniones: enlace('Opiniones'),
  titular: texto(120, 'Titular'), nif: texto(20, 'NIF'), domicilio: texto(200, 'Domicilio'),
  emojis: texto(60, 'Emojis').refine((t) => !/[\p{L}<>]/u.test(t), 'Emojis: pon solo emojis, sin letras.'), envio: texto(140, 'Envío'),
  resenas: z.array(z.object({ nombre: texto(40, 'Nombre').min(1, 'Hay una opinión sin nombre.'), texto: texto(400, 'Opinión').min(3, 'Hay una opinión sin texto.'), pieza: texto(80, 'Pieza') })).max(30, 'Como mucho 30 opiniones.'),
  campana: z.object({
    titulo: texto(60, 'Título de la campaña'), texto: texto(220, 'Texto de la campaña'), boton: texto(30, 'Botón de la campaña'), hasta: z.union([z.literal(''), z.iso.date('La fecha de la campaña no es válida.')]),
    enlace: z.union([z.string().regex(/^\/(?![/\\])[\w/?=&#.-]*$/), enlace('Enlace de la campaña')], 'Enlace de la campaña: copia la dirección entera de la página, con https://'),
  }),
  colores: z.array(z.object({ n: texto(30, 'Color').min(2, 'Hay un color sin nombre.'), c: z.string().regex(/^#[0-9a-f]{6}$/i) })).min(1, 'Deja al menos un color.').max(40),
})
