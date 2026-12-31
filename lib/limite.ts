import 'server-only'
import { headers } from 'next/headers'
import { bd } from './bd'

/** Apunta un intento y dice si con él se pasa del máximo en 15 minutos. */
export async function pasarse(clave: string, max: number) {
  const sql = bd()
  const van = async () => (await sql`select count(*)::int as n from yel3d.intentos where clave = ${clave} and momento > now() - interval '15 minutes'`)[0].n as number
  if ((await van()) >= max) return true
  // Se apunta antes de volver a contar, para que muchos a la vez no se salten el límite.
  await sql`insert into yel3d.intentos (clave) values (${clave})`
  return (await van()) > max
}

/**
 * La dirección de quien pide. En IPv6 cada casa tiene millones, así que cuenta la red entera (/64).
 * La primera cabecera la pone Netlify; en otros sitios vale el último salto, que es el que añade el proxy propio.
 */
export async function quienPide() {
  const h = await headers()
  const ip = (h.get('x-nf-client-connection-ip') ?? h.get('x-forwarded-for')?.split(',').at(-1) ?? '').trim().toLowerCase().replace(/^::ffff:(?=\d+\.)/, '')
  if (!ip.includes(':')) return ip || 'local'
  const [a, b = []] = ip.split('::').map((x) => (x ? x.split(':') : []))
  const ceros = Array(Math.max(0, 8 - a.length - b.length)).fill('0')
  return [...a, ...ceros, ...b].slice(0, 4).map((x) => x.replace(/^0+(?=.)/, '')).join(':')
}
