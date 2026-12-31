import type { Metadata } from 'next'

export function pagina(ruta: string, title: string, description: string, foto = '/compartir.jpg'): Metadata {
  return { title, description, alternates: { canonical: ruta }, openGraph: { title, description, url: ruta, siteName: 'YEL3D', locale: 'es_ES', type: 'website', images: [foto] } }
}
