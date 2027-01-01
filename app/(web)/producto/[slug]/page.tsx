import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Datos } from '@/componentes/Datos'
import { Foto } from '@/componentes/Foto'
import { Galeria } from '@/componentes/Galeria'
import { Pedir } from '@/componentes/Pedir'
import { Tarjeta } from '@/componentes/Tarjeta'
import { escaparate } from '@/lib/bd'
import { pagina } from '@/lib/seo'
import { sitio } from '@/lib/sitio'
import { precioDe, urlFoto } from '@/lib/tipos'

type P = { params: Promise<{ slug: string }> }
export const generateStaticParams = async () => (await escaparate()).productos.map(({ slug }) => ({ slug }))
const buscar = async ({ params }: P) => { const { slug } = await params, t = await escaparate(); return { ...t, p: t.productos.find((x) => x.slug === slug) } }

export async function generateMetadata(props: P): Promise<Metadata> {
  const { p } = await buscar(props)
  if (!p) return { title: 'Esta pieza ya no está | YEL3D', robots: { index: false } }
  const d = `${p.descripcion.replace(/\s+/g, ' ').slice(0, 110).replace(/\s\S*$/, (m) => (p.descripcion.length > 110 ? '…' : m))} ${precioDe(p)}, impreso en 3D en el color que elijas.`
  return pagina(`/producto/${p.slug}`, `${p.nombre} | YEL3D`, d.trim(), p.fotos[0] ? urlFoto(p.fotos[0]) : undefined)
}

export default async function Ficha(props: P) {
  const { p, ajustes: a, categorias, productos } = await buscar(props)
  if (!p) notFound()
  const u = sitio(), cat = categorias.find((c) => c.id === p.categoria_id)!
  const otros = [...productos.filter((x) => x.id !== p.id && x.categoria_id === p.categoria_id), ...productos.filter((x) => x.categoria_id !== p.categoria_id && x.destacado)].slice(0, 4)
  const datos = [['Medidas', p.medidas], ['Material', p.material], ['Plazo', a.plazo], ['Envío', a.envio || 'Te decimos el precio antes de confirmar']].filter(([, v]) => v)
  return (
    <>
      {p.precio !== null && <Datos d={{
        '@context': 'https://schema.org', '@type': 'Product', name: p.nombre, description: p.descripcion || p.nombre, brand: { '@type': 'Brand', name: 'YEL3D' }, ...(p.fotos.length && { image: p.fotos.map((f) => u + urlFoto(f)) }), ...(p.material && { material: p.material }),
        offers: { '@type': 'Offer', url: `${u}/producto/${p.slug}`, price: (p.precio / 100).toFixed(2), priceCurrency: 'EUR', availability: `https://schema.org/${p.agotado ? 'OutOfStock' : 'MadeToOrder'}`, itemCondition: 'https://schema.org/NewCondition' },
      }} />}
      <Datos d={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Tienda', '/tienda'], [p.nombre, `/producto/${p.slug}`]].map(([name, r], i) => ({ '@type': 'ListItem', position: i + 1, name, item: u + r })) }} />
      <article className="ancho ficha">
        {p.fotos.length ? <Galeria key={p.id} fotos={p.fotos} nombre={p.nombre} /> : <div className="galeria"><Foto p={p} /><p className="nota">Dibujo orientativo. Pídenos una foto por WhatsApp.</p></div>}
        <div className="f-datos">
          <Link className="volver" href={`/tienda#${cat.slug}`}>{cat.nombre}</Link>
          <h1>{p.nombre}</h1>
          <p className="f-precio">{precioDe(p)}</p>
          {p.descripcion.split(/\n+/).filter(Boolean).map((t) => <p key={t}>{t}</p>)}
          <Pedir key={p.id} sitio={u} a={{ whatsapp: a.whatsapp, enlace: a.enlace }} colores={a.colores.filter((c) => p.colores.includes(c.n))}
            p={{ slug: p.slug, nombre: p.nombre, precio: p.precio, desde: p.desde, texto: p.texto, enlace: p.enlace, boton: p.boton, agotado: p.agotado }} />
          <dl>{datos.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}<div><dt>Devoluciones</dt><dd>Si llega mal, la repetimos o te devolvemos el dinero. <Link href="/devoluciones">Ver condiciones</Link></dd></div></dl>
        </div>
      </article>
      {otros.length > 0 && <section className="ancho bloque" aria-labelledby="h-otros"><h2 id="h-otros">También te puede gustar</h2><div className="rejilla">{otros.map((x) => <Tarjeta key={x.id} p={x} />)}</div></section>}
    </>
  )
}
