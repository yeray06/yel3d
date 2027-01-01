import Link from 'next/link'
import { precioDe, type Producto } from '@/lib/tipos'
import { Foto } from './Foto'

export function Tarjeta({ p, tam, pronto }: { p: Producto; tam?: string; pronto?: boolean }) {
  return (
    <Link className="tarjeta" href={`/producto/${p.slug}`}>
      <span className="t-foto"><Foto p={p} tam={tam} pronto={pronto} />{p.etiqueta && !p.agotado && <em>{p.etiqueta}</em>}</span>
      <span className="t-pie"><span className="t-nombre">{p.nombre}</span><span className="t-precio">{p.agotado ? 'Agotado' : precioDe(p)}</span></span>
    </Link>
  )
}
