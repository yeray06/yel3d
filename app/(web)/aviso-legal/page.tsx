import { escaparate } from '@/lib/bd'
import { pagina } from '@/lib/seo'
import { telefono } from '@/lib/tipos'

export const metadata = pagina('/aviso-legal', 'Aviso legal | YEL3D', 'Quién está detrás de YEL3D y las condiciones de uso de esta web.')
export default async function AvisoLegal() {
  const { ajustes: a } = await escaparate()
  return (
    <article className="ancho legal">
      <h1>Aviso legal</h1>
      <h2>Quién lleva esta web</h2>
      <ul>
        <li>Nombre comercial: YEL3D</li>{a.titular && <li>Titular: {a.titular}</li>}{a.nif && <li>NIF: {a.nif}</li>}{a.domicilio && <li>Domicilio: {a.domicilio}</li>}
        <li>Correo: <a href={`mailto:${a.correo}`}>{a.correo}</a></li><li>Teléfono y WhatsApp: {telefono(a.whatsapp)}</li>
      </ul>
      <h2>Precios y pedidos</h2>
      <p>Los precios están en euros. Pulsar el botón de pedir no obliga a nada: abre una conversación en la que confirmamos el precio final, la entrega y el pago antes de imprimir.</p>
      <h2>Textos, fotos y marcas</h2>
      <p>Los diseños, textos y fotos propios de esta web son de YEL3D y no se pueden copiar sin permiso. PlayStation, Xbox y las demás marcas que se nombran son de sus dueños y solo se citan para decir con qué es compatible cada pieza.</p>
      <h2>Enlaces</h2>
      <p>Algunos enlaces llevan a otras webs, como WhatsApp o Instagram. De lo que hay en ellas responden sus dueños.</p>
      <h2>Ley aplicable</h2>
      <p>Se aplica la ley española. Si compras como consumidor, puedes reclamar en los juzgados del lugar donde vives.</p>
    </article>
  )
}
