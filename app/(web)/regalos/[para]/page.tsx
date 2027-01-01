import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Tarjeta } from '@/componentes/Tarjeta'
import { escaparate } from '@/lib/bd'
import { pagina } from '@/lib/seo'
import { PARA } from '@/lib/tipos'

type P = { params: Promise<{ para: string }> }
export const generateStaticParams = () => PARA.map((x) => ({ para: x.id }))
const buscar = async ({ params }: P) => {
  const { para } = await params, x = PARA.find((y) => y.id === para), { productos } = await escaparate()
  return { x, productos: productos.filter((p) => p.para.includes(para)) }
}
export async function generateMetadata(props: P) {
  const { x, productos } = await buscar(props)
  if (!x) return {}
  return { ...pagina(`/regalos/${x.id}`, `${x.titulo} impresos en 3D | YEL3D`, `${x.frase} Eliges el color y se imprime por encargo.`), ...(productos.length < 2 && { robots: { index: false } }) }
}
export default async function Regalos(props: P) {
  const { x, productos } = await buscar(props)
  if (!x || !productos.length) notFound()
  return (
    <>
      <div className="ancho t-cabeza"><h1>{x.titulo}</h1><p>{x.frase}</p></div>
      <div className="ancho"><div className="rejilla">{productos.map((p, i) => <Tarjeta key={p.id} p={p} pronto={i < 2} />)}</div></div>
      <nav className="ancho bloque" aria-label="Otros regalos"><h2>¿Buscas para otra persona?</h2><ul className="para">{PARA.filter((y) => y.id !== x.id).map((y) => <li key={y.id}><Link href={`/regalos/${y.id}`}><i aria-hidden="true">{y.emoji}</i>{y.nombre}</Link></li>)}</ul></nav>
    </>
  )
}
