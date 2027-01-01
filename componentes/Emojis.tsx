/** Emojis que suben despacio por detrás del contenido de una sección. Solo CSS: no gastan batería con cálculos. */
export function Emojis({ lista, n = 14, semilla = 1 }: { lista: string[]; n?: number; semilla?: number }) {
  if (!lista.length) return null
  // Reparto fijo (no al azar) para que el servidor y el navegador pinten lo mismo.
  const al = (i: number, k: number) => ((i + 1) * k * 0.61803 * semilla) % 1
  return (
    <div className="emojis" aria-hidden="true">{Array.from({ length: n }, (_, i) => {
      const dura = 15 + al(i, 7) * 14
      return <span key={i} style={{ left: `${((i + al(i, 3)) / n) * 100}%`, fontSize: `${18 + al(i, 5) * 24}px`, animationDuration: `${dura}s`, animationDelay: `${-al(i, 11) * dura}s`, '--va': `${al(i, 13) * 90 - 45}px`, '--gira': `${al(i, 17) * 90 - 45}deg` } as React.CSSProperties}><i style={{ animationDelay: `${-al(i, 19) * 4}s` }}>{lista[i % lista.length]}</i></span>
    })}</div>
  )
}
