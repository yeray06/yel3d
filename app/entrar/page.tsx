import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Marca } from '@/componentes/Marca'
import { hayBase } from '@/lib/bd'
import { usuarioActual } from '@/lib/sesion'
import { Formulario } from './formulario'

export const metadata: Metadata = { title: 'Entrar | YEL3D', robots: { index: false } }
export const dynamic = 'force-dynamic'
export default async function Entrar() {
  if (await usuarioActual()) redirect('/panel')
  return <main className="suelta"><Marca /><h1>Entra en tu tienda</h1>{!hayBase() && <p className="ojo">La web no encuentra su base de datos, así que ahora no se puede entrar.</p>}<Formulario /></main>
}
