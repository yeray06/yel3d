import Link from 'next/link'
import { Dudas } from '@/componentes/Dudas'
import { Datos } from '@/componentes/Datos'
import { Emojis } from '@/componentes/Emojis'
import { Foto } from '@/componentes/Foto'
import { Hacedor } from '@/componentes/Hacedor'
import { Tarjeta } from '@/componentes/Tarjeta'
import { escaparate } from '@/lib/bd'
import { whatsapp } from '@/lib/pedido'
import { pagina } from '@/lib/seo'
import { sitio } from '@/lib/sitio'
import { PARA, separarEmojis } from '@/lib/tipos'

export const metadata = pagina('/', 'YEL3D | Regalos y figuras impresos en 3D, personalizados', 'Regalos, figuras, soportes y cosas para casa impresos en 3D. Eliges el color, añades un nombre y lo pides por WhatsApp. Cada pieza se hace por encargo.')

export default async function Portada() {
  const { ajustes: a, categorias, productos } = await escaparate()
  const caja = productos.find((p) => p.slug === 'cajita-corazon-personalizada' && !p.agotado)
  const elegidos = productos.filter((p) => p.destacado)
  const destacados = (elegidos.length ? elegidos : productos).slice(0, 5)
  const u = sitio(), emojis = separarEmojis(a.emojis), c = a.campana
  const campana = c.titulo && (!c.hasta || new Date().toISOString().slice(0, 10) <= c.hasta)
  const para = PARA.map((x) => ({ ...x, n: productos.filter((p) => p.para.includes(x.id)).length })).filter((x) => x.n)
  return (
    <>
      <Datos d={{
        '@context': 'https://schema.org', '@type': 'OnlineStore', '@id': `${u}/#tienda`, name: 'YEL3D', url: `${u}/`, logo: `${u}/logo.png`, image: `${u}/compartir.jpg`,
        description: 'Piezas impresas en 3D por encargo.', email: a.correo, telephone: `+${a.whatsapp}`, areaServed: 'ES', sameAs: [a.instagram, a.tiktok, a.facebook].filter(Boolean),
      }} />
      <Hacedor colores={a.colores} slug={caja?.slug ?? null} precio={caja?.precio ?? null} emojis={emojis}>
        <h1>Impreso en 3D, con tu color y tu nombre</h1>
        <p>Regalos, figuras y cosas para casa que hacemos una a una cuando las pides. Prueba con esta cajita.</p>
      </Hacedor>
      <ul className="confianza ancho">
        <li><b>{a.plazo}</b><span>Cada pieza se imprime al pedirla</span></li>
        <li><b>Color y nombre a tu gusto</b><span>Sin pedido mínimo</span></li>
        <li><b>Hablas con quien lo hace</b><span>Por WhatsApp, sin registrarte</span></li>
        <li><b>Si llega mal, se repite</b><span>O te devolvemos el dinero</span></li>
      </ul>

      <section className="ancho bloque" aria-labelledby="h-dest">
        <div className="b-cabeza"><h2 id="h-dest">Para ir abriendo boca</h2><Link href="/tienda">Ver las {productos.length} piezas</Link></div>
        <div className={`rejilla ${destacados.length === 5 ? 'cinco' : ''}`}>{destacados.map((p, i) => <Tarjeta key={p.id} p={p} tam={i ? undefined : '(min-width: 900px) 50vw, 100vw'} />)}</div>
      </section>

      {para.length > 1 && (
        <section id="para-quien" className="ancho bloque" aria-labelledby="h-para">
          <h2 id="h-para">¿Para quién es?</h2>
          <ul className="para">{para.map((x) => <li key={x.id}><Link href={`/regalos/${x.id}`}><i aria-hidden="true">{x.emoji}</i>{x.nombre}</Link></li>)}</ul>
        </section>
      )}

      {campana && (
        <section className="campana"><Emojis lista={emojis} n={10} semilla={2.3} /><div className="ancho">
          <h2>{c.titulo}</h2><div><p>{c.texto}</p>{c.enlace && <a className="boton" href={c.enlace}>{c.boton || 'Ver más'}</a>}</div>
        </div></section>
      )}

      <section className="ancho bloque" aria-labelledby="h-cat">
        <h2 id="h-cat">Compra por categoría</h2>
        <ul className="familias">{categorias.map((x) => { const p = productos.find((y) => y.categoria_id === x.id && y.fotos.length) ?? productos.find((y) => y.categoria_id === x.id)!; return <li key={x.id}><Link href={`/tienda#${x.slug}`}><Foto p={{ ...p, nombre: '' }} tam="(min-width: 900px) 16vw, 45vw" /><span>{x.nombre}</span></Link></li> })}</ul>
      </section>

      <section id="como" className="ancho bloque como">
        <h2>Cómo se pide</h2>
        <ol>
          <li><h3>Eliges</h3><p>La pieza, el color y, si quieres, un nombre o una fecha.</p></li>
          <li><h3>Nos llega por WhatsApp</h3><p>Se abre un mensaje con el pedido ya escrito. Hablamos contigo para cerrar los detalles, el pago y la entrega.</p></li>
          <li><h3>Lo imprimimos</h3><p>Capa a capa, solo para ti. {a.plazo}.</p></li>
        </ol>
      </section>

      {a.resenas.length > 0 && (
        <section className="ancho bloque" aria-labelledby="h-res">
          <div className="b-cabeza"><h2 id="h-res">Lo que nos escriben</h2>{a.opiniones && <a href={a.opiniones} target="_blank" rel="noopener">Leer todas las opiniones</a>}</div>
          <ul className="resenas">{a.resenas.slice(0, 6).map((x, k) => <li key={k}><blockquote>{x.texto}</blockquote><p><b>{x.nombre}</b>{x.pieza && `, ${x.pieza}`}</p></li>)}</ul>
          <p className="nota">Son mensajes de clientes con pedido, copiados por Eva tal como llegaron.</p>
        </section>
      )}

      <section className="idea"><Emojis lista={emojis} n={12} semilla={1.7} /><div className="ancho">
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
      <Dudas a={a} />
    </>
  )
}
