'use client'
import { useSyncExternalStore } from 'react'
import type { Linea } from './pedido'

const CLAVE = 'yel3d-pedido', VACIA: Linea[] = []
let texto: string | null = null, lineas = VACIA
const oyentes = new Set<() => void>()
function leer(): Linea[] {
  let t: string | null = null
  try { t = localStorage.getItem(CLAVE) } catch { return lineas }
  if (t !== texto) { texto = t; try { const v = JSON.parse(t ?? '[]'); lineas = Array.isArray(v) ? v : VACIA } catch { lineas = VACIA } }
  return lineas
}
export function poner(nuevas: Linea[]) {
  try { localStorage.setItem(CLAVE, JSON.stringify(nuevas)) } catch { lineas = nuevas }
  oyentes.forEach((o) => o())
}
export function anadir(l: Linea) {
  const v = leer(), i = v.findIndex((x) => x.slug === l.slug && x.color === l.color && x.texto === l.texto)
  poner(i < 0 ? [...v, l] : v.map((x, k) => (k === i ? { ...l, n: Math.min(99, x.n + l.n) } : x)))
}
/** El pedido que el cliente va juntando. Solo vive en su navegador. */
export const useCesta = () => useSyncExternalStore(
  (o) => { oyentes.add(o); addEventListener('storage', o); return () => { oyentes.delete(o); removeEventListener('storage', o) } }, leer, () => VACIA)
