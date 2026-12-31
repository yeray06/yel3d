import type { MetadataRoute } from 'next'
import { escaparate } from '@/lib/bd'
import { sitio } from '@/lib/sitio'
import { urlFoto } from '@/lib/tipos'

export const revalidate = 86400
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const u = sitio(), { productos } = await escaparate()
  return [...['/', '/tienda', '/devoluciones', '/privacidad', '/aviso-legal'].map((r) => ({ url: u + r })), ...productos.map((p) => ({ url: `${u}/producto/${p.slug}`, images: p.fotos.map((f) => u + urlFoto(f)) }))]
}
