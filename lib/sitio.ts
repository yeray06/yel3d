/** Dirección pública de la web, sin barra final. Netlify da URL; Vercel, la suya. */
export function sitio() {
  const v = process.env.SITIO || process.env.URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || ''
  return (v && !v.startsWith('http') ? `https://${v}` : v).replace(/\/$/, '')
}
