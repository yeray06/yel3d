import { escaparate } from '@/lib/bd'
import { sitio } from '@/lib/sitio'
import { Resumen } from './resumen'

export const metadata = { title: 'Tu pedido | YEL3D', robots: { index: false } }
export default async function Pedido() {
  const { ajustes: a, productos } = await escaparate()
  return <div className="ancho pedido"><h1>Tu pedido</h1><Resumen whatsapp={a.whatsapp} sitio={sitio()} productos={productos.map(({ slug, nombre, precio, fotos, agotado }) => ({ slug, nombre, precio, fotos, agotado }))} /></div>
}
