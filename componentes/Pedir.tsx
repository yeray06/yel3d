'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { anadir } from '@/lib/cesta'
import { enlaceAjeno, mensaje, whatsapp } from '@/lib/pedido'
import { celebrar } from '@/lib/fiesta'
import { precioDe, type Ajustes, type Color, type Producto } from '@/lib/tipos'

type P = Pick<Producto, 'slug' | 'nombre' | 'precio' | 'desde' | 'texto' | 'enlace' | 'boton' | 'agotado'>
export function Pedir({ p, colores, a, sitio }: { p: P; colores: Color[]; a: Pick<Ajustes, 'whatsapp' | 'enlace'>; sitio: string }) {
  const [color, setColor] = useState(colores[0]?.n ?? '')
  const [texto, setTexto] = useState('')
  const [n, setN] = useState(1)
  const [puesto, setPuesto] = useState(false)
  const [regalo, setRegalo] = useState(false)
  const [fija, setFija] = useState(false)
  const boton = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    const q = new URLSearchParams(location.search), c = q.get('color')
    if (c && colores.some((x) => x.n === c)) setColor(c)
    if (p.texto && q.get('texto')) setTexto(q.get('texto')!.slice(0, 40))
  }, [colores, p.texto])
  // En el móvil, el botón de pedir se queda abajo cuando el de verdad no se ve.
  useEffect(() => {
    if (!boton.current) return
    const o = new IntersectionObserver(([x]) => setFija(!x.isIntersecting), { rootMargin: '0px 0px -20px' })
    o.observe(boton.current)
    return () => o.disconnect()
  }, [])
  const ajeno = enlaceAjeno(p, a)
  const linea = { slug: p.slug, nombre: p.nombre, precio: p.precio, n, ...(color && { color }), ...(p.texto && texto.trim() && { texto: texto.trim() }) }
  const cambio = <T,>(f: (x: T) => void) => (x: T) => { f(x); setPuesto(false) }
  const destino = ajeno || whatsapp(a, mensaje([linea], sitio, regalo)), rotulo = p.boton || (ajeno ? 'Comprar' : 'Pedir por WhatsApp')
  const pregunta = whatsapp(a, `Hola, YEL3D. Me interesa «${p.nombre}», que ahora sale agotado. ${sitio}/producto/${p.slug}`)

  if (p.agotado) return <div className="pedir"><p className="ojo">Ahora mismo está agotado.</p><a className="boton" href={pregunta} target="_blank" rel="noopener">Preguntar cuándo vuelve</a></div>
  return (
    <div className="pedir">
      {colores.length > 0 && (
        <fieldset className="colores"><legend>Color: <b>{color}</b></legend>
          {colores.map((x) => <label key={x.n} title={x.n}><input type="radio" name="color" checked={x.n === color} onChange={() => cambio(setColor)(x.n)} aria-label={x.n} /><i style={{ background: x.c }} /></label>)}
        </fieldset>
      )}
      {p.texto && <label className="campo"><span>Nombre, fecha o mensaje</span><input value={texto} maxLength={40} onChange={(e) => cambio(setTexto)(e.target.value)} autoComplete="off" /></label>}
      {!ajeno && (
        <div className="cuantas" role="group" aria-label="Cantidad">
          <button type="button" onClick={() => cambio(setN)(Math.max(1, n - 1))} disabled={n < 2} aria-label="Una menos">−</button>
          <output aria-live="polite">{n}</output>
          <button type="button" onClick={() => cambio(setN)(Math.min(99, n + 1))} aria-label="Una más">+</button>
        </div>
      )}
      {!ajeno && <label className="si"><input type="checkbox" checked={regalo} onChange={(e) => setRegalo(e.target.checked)} /><span>Es para regalar</span></label>}
      <a ref={boton} className="boton" href={destino} target="_blank" rel="noopener">{rotulo}</a>
      <div className={fija ? 'barra' : 'barra fuera'} inert={!fija}><span><b>{precioDe(p)}</b>{color && <small>{color}</small>}</span><a className="boton" href={destino} target="_blank" rel="noopener">{rotulo}</a></div>
      {!ajeno && (puesto
        ? <p className="puesto" role="status">Está en tu pedido. <Link href="/pedido">Ver el pedido</Link> o <Link href="/tienda">seguir mirando</Link>.</p>
        : <button type="button" className="boton claro" onClick={(e) => { anadir(linea); setPuesto(true); celebrar(e.currentTarget) }}>Añadir al pedido y seguir mirando</button>)}
      {!ajeno && <p className="nota">Se abre WhatsApp con todo escrito. No pagas nada hasta que hablemos.</p>}
    </div>
  )
}
