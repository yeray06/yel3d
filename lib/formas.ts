/** Formas hechas por capas, como las hace la impresora: para cada altura, los tramos en los que hay material. */
type Dentro = (x: number, y: number) => boolean // x de -1 a 1; y de 0 (abajo) a 1 (arriba)
const FORMAS = {
  corazon: (x, y) => { const a = x * 1.16, b = y * 2.2 - 0.985; return (a * a + b * b - 1) ** 3 - a * a * b ** 3 <= 0 },
  jarron: (x, y) => Math.abs(x) < 0.5 + 0.24 * Math.sin(y * 5.2 - 0.5) + (y > 0.93 ? 0.05 : 0),
  marco: (x, y) => Math.abs(x) < 0.8 && !(Math.abs(x) < 0.56 && y > 0.13 && y < 0.87),
  organizador: (x, y) => (x > -0.85 && x < -0.32 && y < 0.95) || (x > -0.26 && x < 0.27 && y < 0.62) || (x > 0.33 && x < 0.86 && y < 0.36),
  popit: (x, y) => { const b = y * 2 - 1; if (Math.abs(x) > 0.9 || Math.abs(b) > 0.9) return false; const c = (v: number) => ((v + 4.5) % 0.6) - 0.3; return c(x) ** 2 + c(b) ** 2 > 0.045 },
  escalera: (x, y) => x > -0.85 && x < 0.85 && y < (x < -0.28 ? 0.35 : x < 0.28 ? 0.65 : 0.96),
} satisfies Record<string, Dentro>
export type Forma = keyof typeof FORMAS

const DE: Record<string, Forma> = { 'marco-de-fotos-con-relieve': 'marco', 'organizador-de-escritorio': 'organizador', 'pop-it': 'popit', 'vitrina-para-cartas-de-coleccion': 'escalera' }
export const formaDe = (slug: string): Forma => DE[slug] ?? 'jarron'

/** Una línea SVG por capa, de abajo arriba, en un lienzo de 200 × 200. */
export function capas(forma: Forma, n: number) {
  const dentro: Dentro = FORMAS[forma], alto = 176 / n
  return Array.from({ length: n }, (_, i) => {
    const y = (i + 0.5) / n, py = (188 - (i + 0.5) * alto).toFixed(1)
    let d = '', desde: number | null = null
    for (let k = 0; k <= 200; k++) {
      const hay = k < 200 && dentro(k / 100 - 1, y)
      if (hay && desde === null) desde = k
      if (!hay && desde !== null) { if (k - desde > 2) d += `M${(12 + desde * 0.88 + alto / 2).toFixed(1)} ${py}H${Math.max(12 + desde * 0.88 + alto / 2 + 0.1, 12 + k * 0.88 - alto / 2).toFixed(1)}`; desde = null }
    }
    return d
  })
}
