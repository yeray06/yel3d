import { escaparate } from '@/lib/bd'
import { pagina } from '@/lib/seo'
import { telefono } from '@/lib/tipos'

export const metadata = pagina('/devoluciones', 'Pedidos y devoluciones | YEL3D', 'Cómo se confirma un pedido en YEL3D, cuándo llega y qué hacer si la pieza no está bien.')
export default async function Devoluciones() {
  const { ajustes: a } = await escaparate()
  return (
    <article className="ancho legal">
      <h1>Pedidos y devoluciones</h1>
      <h2>Cuándo es firme un pedido</h2><p>Cuando hemos hablado contigo y has dado el visto bueno al precio, al diseño y a la entrega. Hasta entonces puedes cambiarlo o dejarlo sin explicar nada.</p>
      <h2>Plazo</h2><p>{a.plazo}. Si una pieza va a tardar más, te lo decimos antes de que la confirmes.</p>
      <h2>Si llega rota o no es lo que pediste</h2><p>Escríbenos por WhatsApp al {telefono(a.whatsapp)} con una foto y la repetimos o te devolvemos el dinero. Además, tienes la garantía legal de tres años.</p>
      <h2>Si cambias de idea</h2><p>Lo que se fabrica a tu medida o lleva tu nombre no se puede devolver solo por cambiar de idea: la ley lo excluye de los 14 días de desistimiento. Para las demás piezas tienes 14 días desde que la recibes; escríbenos y te explicamos cómo mandarla.</p>
    </article>
  )
}
