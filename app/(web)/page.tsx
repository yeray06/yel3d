import Link from 'next/link'
import { Datos } from '@/componentes/Datos'
import { Hacedor } from '@/componentes/Hacedor'
import { Tarjeta } from '@/componentes/Tarjeta'
import { escaparate } from '@/lib/bd'
import { whatsapp } from '@/lib/pedido'
import { pagina } from '@/lib/seo'
import { sitio } from '@/lib/sitio'

export const metadata = pagina('/', 'YEL3D | Regalos y figuras impresos en 3D, personalizados', 'Regalos, figuras, soportes y cosas para casa impresos en 3D. Eliges el color, añades un nombre y lo pides por WhatsApp. Cada pieza se hace por encargo.')

export default async function Portada() {
  const { ajustes: a, categorias, productos } = await escaparate()
  const caja = productos.find((p) => p.slug === 'cajita-corazon-personalizada' && !p.agotado)
  const elegidos = productos.filter((p) => p.destacado)
  const destacados = (elegidos.length ? elegidos : productos).slice(0, 5)
  const u = sitio()
  return (
    <>
      <Datos d={{
        '@context': 'https://schema.org', '@type': 'OnlineStore', '@id': `${u}/#tienda`, name: 'YEL3D', url: `${u}/`, logo: `${u}/logo.png`, image: `${u}/compartir.jpg`,
        description: 'Piezas impresas en 3D por encargo.', email: a.correo, telephone: `+${a.whatsapp}`, areaServed: 'ES', sameAs: [a.instagram, a.tiktok, a.facebook].filter(Boolean),
      }} />
      <Hacedor colores={a.colores} slug={caja?.slug ?? null} precio={caja?.precio ?? null}>
        <h1>Impreso en 3D, con tu color y tu nombre</h1>
        <p>Regalos, figuras y cosas para casa que hacemos una a una cuando las pides. Prueba con esta cajita.</p>
      </Hacedor>

      <section className="ancho bloque" aria-labelledby="h-dest">
        <div className="b-cabeza"><h2 id="h-dest">Para ir abriendo boca</h2><Link href="/tienda">Ver las {productos.length} piezas</Link></div>
        <div className={`rejilla ${destacados.length === 5 ? 'cinco' : ''}`}>{destacados.map((p, i) => <Tarjeta key={p.id} p={p} tam={i ? undefined : '(min-width: 900px) 50vw, 100vw'} />)}</div>
        <ul className="familias">{categorias.map((c) => <li key={c.id}><Link href={`/tienda#${c.slug}`}>{c.nombre}</Link></li>)}</ul>
      </section>

      <section id="como" className="ancho bloque como">
        <h2>Cómo se pide</h2>
        <ol>
          <li><h3>Eliges</h3><p>La pieza, el color y, si quieres, un nombre o una fecha.</p></li>
          <li><h3>Nos llega por WhatsApp</h3><p>Se abre un mensaje con el pedido ya escrito. Hablamos contigo para cerrar los detalles, el pago y la entrega.</p></li>
          <li><h3>Lo imprimimos</h3><p>Capa a capa, solo para ti. {a.plazo}.</p></li>
        </ol>
      </section>

      <section className="idea"><div className="ancho">
        <h2>¿Lo que buscas no está en la tienda?</h2>
        <div><p>Mándanos una foto, un dibujo o una idea a medias. Te decimos si se puede hacer y cuánto cuesta.</p>
          <a className="boton" href={whatsapp(a, 'Hola, YEL3D. Tengo una idea y quiero saber si se puede imprimir: ')} target="_blank" rel="noopener">Contar mi idea</a></div>
      </div></section>

      <section id="eva" className="ancho bloque eva">
        <img src="/fotos/logo-yel3d.webp" alt="Logotipo de YEL3D: ideas que cobran vida en 3D" width={560} height={546} loading="lazy" />
        <div>
          <h2>Quién lo hace</h2>
          {a.sobre.split(/\n+/).map((t) => <p key={t}>{t}</p>)}
          {a.cifras && <p className="cifras">{a.cifras} {a.opiniones && <a href={a.opiniones} target="_blank" rel="noopener">Leer las opiniones</a>}</p>}
        </div>
      </section>
    </>
  )
}
