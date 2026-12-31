import type { Metadata, Viewport } from 'next'
import { preload } from 'react-dom'
import { sitio } from '@/lib/sitio'
import './web.css'

export const metadata: Metadata = {
  metadataBase: new URL(sitio() || 'http://localhost:3000'),
  title: 'YEL3D', description: 'Piezas impresas en 3D, en el color que elijas.', twitter: { card: 'summary_large_image' },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, colorScheme: 'light' }

export default function Raiz({ children }: { children: React.ReactNode }) {
  for (const l of ['display', 'text']) preload(`/letras/wix-madefor-${l}-latin-wght-normal.woff2`, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' })
  return <html lang="es"><body>{children}</body></html>
}
