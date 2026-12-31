import { Datos } from '@/componentes/Datos'
import { Tarjeta } from '@/componentes/Tarjeta'
import { escaparate } from '@/lib/bd'
import { pagina } from '@/lib/seo'
import { sitio } from '@/lib/sitio'

export const metadata = pagina('/tienda', 'Tienda de impresión 3D: figuras, soportes y regalos | YEL3D', 'Todas las piezas de YEL3D con su precio: figuras, soportes para mando y auriculares, expositores, maceteros y regalos con nombre, en el color que elijas.')

export default async function Tienda() {
  const { ajustes: a, categorias, productos } = await escaparate()
  return (
    <>
      <Datos d={{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: productos.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${sitio()}/producto/${p.slug}`, name: p.nombre })) }} />
      <div className="ancho t-cabeza"><h1>Tienda</h1><p>Cada pieza se imprime cuando la pides, en el color que elijas. {a.plazo}.</p></div>
      <nav className="t-indice" aria-label="Categorías"><ul className="ancho">{categorias.map((c) => <li key={c.id}><a href={`#${c.slug}`}>{c.nombre}</a></li>)}</ul></nav>
      {!productos.length && <p className="ancho bloque">Estamos preparando la tienda. Vuelve en unos días.</p>}
      {categorias.map((c, i) => (
        <section key={c.id} id={c.slug} className="ancho familia" aria-labelledby={`h-${c.slug}`}>
          <div className="f-texto"><h2 id={`h-${c.slug}`}>{c.nombre}</h2>{c.frase && <p>{c.frase}</p>}</div>
          <div className={productos.filter((p) => p.categoria_id === c.id).length < 3 ? 'rejilla par' : 'rejilla'}>{productos.filter((p) => p.categoria_id === c.id).map((p) => <Tarjeta key={p.id} p={p} pronto={!i} tam="(min-width: 900px) 30vw, 50vw" />)}</div>
        </section>
      ))}
    </>
  )
}
