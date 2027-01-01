'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Foto } from '@/componentes/Foto'
import { poner, useCesta } from '@/lib/cesta'
import { mensaje, whatsapp } from '@/lib/pedido'
import { euros, type Producto } from '@/lib/tipos'

export function Resumen({ productos, whatsapp: tel, sitio }: { productos: Pick<Producto, 'slug' | 'nombre' | 'precio' | 'fotos' | 'agotado'>[]; whatsapp: string; sitio: string }) {
  const cesta = useCesta()
  const [regalo, setRegalo] = useState(false)
  // El precio y el nombre salen siempre de la tienda, no de lo que se guardó: así no se queda un precio viejo.
  const filas = cesta.flatMap((l, i) => { const p = productos.find((x) => x.slug === l.slug); return p && !p.agotado ? [{ l: { ...l, nombre: p.nombre, precio: p.precio }, p, i }] : [] })
  if (!filas.length) return <><p>Todavía no has añadido nada. Junta aquí varias piezas y pídelas de una vez.</p><Link className="boton" href="/tienda">Ver la tienda</Link></>
  const cambia = (i: number, n: number) => poner(n < 1 ? cesta.filter((_, k) => k !== i) : cesta.map((x, k) => (k === i ? { ...x, n: Math.min(99, n) } : x)))
  const total = filas.reduce((s, { l }) => s + (l.precio ?? 0) * l.n, 0), abierto = filas.some(({ l }) => l.precio === null)
  return (
    <>
      <ul className="lineas">{filas.map(({ l, p, i }) => (
        <li key={i}>
          <Foto p={p} tam="90px" />
          <div><Link href={`/producto/${p.slug}`}>{p.nombre}</Link><p>{[l.color, l.texto && `«${l.texto}»`].filter(Boolean).join(', ')}</p>
            <div className="cuantas" role="group" aria-label={`Cantidad de ${p.nombre}`}><button type="button" onClick={() => cambia(i, l.n - 1)} aria-label={l.n > 1 ? 'Una menos' : 'Quitar'}>−</button><output>{l.n}</output><button type="button" onClick={() => cambia(i, l.n + 1)} aria-label="Una más">+</button></div></div>
          <b>{l.precio === null ? 'A consultar' : euros(l.precio * l.n)}</b>
        </li>
      ))}</ul>
      <p className="total"><span>Total{abierto && ' (sin lo que está a consultar)'}</span><b>{euros(total)}</b></p>
      <label className="si"><input type="checkbox" checked={regalo} onChange={(e) => setRegalo(e.target.checked)} /><span>Es para regalar</span></label>
      <a className="boton" href={whatsapp({ whatsapp: tel }, `${mensaje(filas.map((f) => f.l), sitio, regalo)}\n\nTotal: ${euros(total)}${abierto ? ' más lo que está a consultar' : ''}`)} target="_blank" rel="noopener">Pedir por WhatsApp</a>
      <p className="nota">Se abre WhatsApp con todo escrito. La entrega y el pago los acordamos por ahí.</p>
      <button type="button" className="enlace" onClick={() => poner([])}>Vaciar el pedido</button>
    </>
  )
}
