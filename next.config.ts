import type { NextConfig } from 'next'

// Todo sale de la propia web: aunque alguien colase código, no podría cargar nada de fuera ni mandar datos a otro sitio.
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
].join('; ')
const GUARDAR = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }]

const config: NextConfig = {
  poweredByHeader: false,
  // Las fotos llegan ya reducidas desde el navegador; el servidor rechaza las de más de 2 MB.
  experimental: { serverActions: { bodySizeLimit: '3mb' } },
  // Las direcciones de la web anterior.
  async redirects() {
    return [['/index.html', '/'], ['/tienda.html', '/tienda'], ['/aviso-legal.html', '/aviso-legal'], ['/privacidad.html', '/privacidad'], ['/cookies.html', '/privacidad'], ['/admin', '/panel']]
      .map(([source, destination]) => ({ source, destination, permanent: true }))
  },
  async headers() {
    return [
      {
        source: '/:ruta*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()' },
        ],
      },
      // Las fotos llevan la suya, más estricta (app/foto).
      { source: '/((?!foto/).*)', headers: [{ key: 'Content-Security-Policy', value: CSP }] },
      // Si cambia una letra o una foto de muestra, hay que cambiarle el nombre.
      { source: '/letras/:f*', headers: GUARDAR },
      { source: '/fotos/:f*', headers: GUARDAR },
    ]
  },
}

export default config
