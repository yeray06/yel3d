import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Marca } from '@/componentes/Marca'
import { baseLista, bd, hayBase } from '@/lib/bd'
import { Formulario } from './formulario'

export const metadata: Metadata = { title: 'Crear tu acceso | YEL3D', robots: { index: false } }
export const dynamic = 'force-dynamic'

export default async function Instalar() {
  if (hayBase()) {
    await baseLista()
    if ((await bd()`select 1 from yel3d.usuarios where rol = 'admin'`).length) notFound()
  }
  return (
    <main className="suelta">
      <Marca />
      <h1>Crea tu acceso a la tienda</h1>
      <Formulario />
    </main>
  )
}
