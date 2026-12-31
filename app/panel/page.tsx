import type { Metadata } from 'next'
import { leerTienda } from '@/lib/bd'
import { exigir } from '@/lib/sesion'
import { Panel } from './panel'
import './panel.css'

export const metadata: Metadata = { title: 'Tu tienda | YEL3D', robots: { index: false } }
export const dynamic = 'force-dynamic'
export default async function Pagina() {
  await exigir()
  return <Panel inicial={await leerTienda()} />
}
