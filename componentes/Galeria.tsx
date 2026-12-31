'use client'
import { useState } from 'react'
import { urlFoto } from '@/lib/tipos'

export function Galeria({ fotos, nombre }: { fotos: string[]; nombre: string }) {
  const [i, setI] = useState(0)
  const f = fotos[i] ?? fotos[0]
  return (
    <div className="galeria">
      <span className="foto"><img src={urlFoto(f)} alt={nombre} width={1000} height={1000} fetchPriority="high" /></span>
      {fotos.length > 1 && <div className="minis">{fotos.map((x, k) => <button key={x} type="button" aria-label={`Foto ${k + 1} de ${fotos.length}`} aria-pressed={k === i} onClick={() => setI(k)}><img src={urlFoto(x, true)} alt="" width={80} height={80} loading="lazy" /></button>)}</div>}
    </div>
  )
}
