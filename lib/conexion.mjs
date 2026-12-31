import postgres from 'postgres'

/** URL de la base, venga de Netlify, de Neon, de Supabase o puesta a mano. */
export function urlBase() {
  return process.env.DATABASE_URL || process.env.NETLIFY_DB_URL || process.env.POSTGRES_URL || ''
}

export function conectar(url, opciones = {}) {
  const u = new URL(url)
  const modo = u.searchParams.get('sslmode')
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname)
  // Algunos proveedores añaden parámetros que Postgres no entiende.
  u.search = ''
  return postgres(u.toString(), {
    // El certificado de Neon se puede verificar; Supabase usa su propia autoridad.
    ssl: local || modo === 'disable' ? false : u.hostname.endsWith('.neon.tech') ? 'verify-full' : 'require',
    prepare: false, // compatible con los poolers de Neon y Supabase
    max: 5,
    idle_timeout: 20,
    connect_timeout: 15,
    onnotice: () => {},
    ...opciones,
  })
}
