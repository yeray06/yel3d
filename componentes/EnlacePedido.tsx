'use client'
import Link from 'next/link'
import { useCesta } from '@/lib/cesta'

export function EnlacePedido() {
  const n = useCesta().reduce((s, l) => s + l.n, 0)
  return <Link href="/pedido" className="e-pedido">Tu pedido{n > 0 && <b aria-label={`${n} piezas`}>{n}</b>}</Link>
}
