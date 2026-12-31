import { capas, type Forma } from '@/lib/formas'

/** Una pieza dibujada capa a capa. Con «imprimir» aparece de abajo arriba, siguiendo a la boquilla. */
export function Pieza({ forma, color, texto = '', n = 30, imprimir = false }: { forma: Forma; color: string; texto?: string; n?: number; imprimir?: boolean }) {
  const letra = Math.min(38, 150 / Math.max(texto.length * 0.6, 1))
  return (
    <svg className={imprimir ? 'pieza imprime' : 'pieza'} viewBox="0 0 200 200" aria-hidden="true" style={{ '--c': color } as React.CSSProperties}>
      <path className="cama" d="M6 192H194" />
      {capas(forma, n).map((d, i) => (
        <g key={i} style={imprimir ? { animationDelay: `${i * 38}ms` } : undefined}>
          <path className="sombra" d={d} strokeWidth={176 / n} />
          <path className="hilo" d={d} strokeWidth={(176 / n) * 0.62} transform={`translate(0 ${-0.09 * (176 / n)})`} />
        </g>
      ))}
      {texto && <text x="100" y={100} textAnchor="middle" dominantBaseline="central" fontSize={letra} style={imprimir ? { animationDelay: `${n * 38}ms` } : undefined}>{texto}</text>}
      {imprimir && <g className="boquilla" style={{ animationDuration: `${n * 38}ms` }}><path d="M88 -26h24v16l-9 9h-6l-9 -9z" /></g>}
    </svg>
  )
}
