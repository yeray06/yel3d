'use client'
import Link from 'next/link'
import { useState } from 'react'
import { euros, type Color } from '@/lib/tipos'
import { Emojis } from './Emojis'
import { Pieza } from './Pieza'

/** La portada: el cliente elige color y nombre, y la cajita se vuelve a imprimir. */
export function Hacedor({ colores, slug, precio, emojis, children }: { emojis: string[]; colores: Color[]; slug: string | null; precio: number | null; children: React.ReactNode }) {
  const [c, setC] = useState(colores[1] ?? colores[0])
  const [texto, setTexto] = useState('Lola')
  const q = new URLSearchParams({ color: c.n, ...(texto.trim() && { texto: texto.trim() }) })
  return (
    <section className="portada" style={{ '--fondo': c.c } as React.CSSProperties}>
      <Emojis lista={emojis} n={16} />
      <div className="ancho">
        <div className="p-texto">{children}</div>
        <div className="p-pieza">
          <Pieza key={c.n} forma="corazon" color={c.c} texto={texto} imprimir />
        </div>
        <div className="p-mandos">
          <fieldset className="colores"><legend>Color</legend>
            {colores.map((x) => <label key={x.n} title={x.n}><input type="radio" name="color-portada" checked={x.n === c.n} onChange={() => setC(x)} aria-label={x.n} /><i style={{ background: x.c }} /></label>)}
          </fieldset>
          <label className="campo"><span>Nombre</span><input value={texto} maxLength={12} onChange={(e) => setTexto(e.target.value)} autoComplete="off" /></label>
          {slug
            ? <Link className="boton" href={`/producto/${slug}?${q}`}>{precio === null ? 'Pedir esta cajita' : `Pedir esta cajita, ${euros(precio)}`}</Link>
            : <Link className="boton" href="/tienda">Ver la tienda</Link>}
        </div>
      </div>
    </section>
  )
}
