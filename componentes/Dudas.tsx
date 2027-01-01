import Link from 'next/link'
import type { Ajustes } from '@/lib/tipos'

export function Dudas({ a }: { a: Ajustes }) {
  const lista: [string, React.ReactNode][] = [
    ['¿Cuánto tarda?', `${a.plazo}. Cada pieza se imprime cuando la pides; si la tuya necesita más tiempo, te lo decimos antes de confirmar.`],
    ['¿Cuánto cuesta el envío?', a.envio || 'Depende del tamaño y de dónde vivas. Te decimos el precio exacto por WhatsApp antes de que confirmes nada.'],
    ['¿Cómo se paga?', 'Lo acordamos por WhatsApp cuando ya está claro qué quieres, en qué color y cuánto cuesta. Pulsar el botón de pedir no te compromete a nada.'],
    ['¿Puedo pedir otro color u otro tamaño?', 'El color lo eliges en cada pieza. Si buscas uno que no sale, o un tamaño distinto, pregúntanos y te decimos si se puede.'],
    ['¿Hacéis piezas que no están en la tienda?', 'Sí. Mándanos una foto, un dibujo o una idea y te decimos si se puede imprimir y cuánto cuesta.'],
    ['¿Y si llega rota o no es lo que pedí?', <>Escríbenos con una foto y la repetimos o te devolvemos el dinero. Lo tienes todo en <Link href="/devoluciones">pedidos y devoluciones</Link>.</>],
  ]
  return (
    <section id="dudas" className="ancho bloque dudas" aria-labelledby="h-dudas">
      <h2 id="h-dudas">Lo que suelen preguntar</h2>
      <div>{lista.map(([p, r]) => <details key={p}><summary>{p}</summary><p>{r}</p></details>)}</div>
    </section>
  )
}
