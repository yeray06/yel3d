import 'server-only'
import { createHash, randomBytes } from 'node:crypto'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { baseLista, bd, hayBase } from './bd'

// El prefijo __Host- obliga al navegador a aceptarla solo por https y solo para esta web.
export const GALLETA = process.env.NODE_ENV === 'production' && !process.env.SIN_HTTPS ? '__Host-yel3d' : 'yel3d'
const DIAS = 30
export const huella = (t: string) => createHash('sha256').update(t).digest('hex')
export type Usuario = { id: string; usuario: string }

export async function abrirSesion(id: string) {
  const token = randomBytes(32).toString('base64url'), caduca = new Date(Date.now() + DIAS * 864e5), sql = bd()
  await sql`delete from yel3d.sesiones where caduca < now()`
  await sql`insert into yel3d.sesiones (token, usuario_id, caduca) values (${huella(token)}, ${id}, ${caduca})`
  ;(await cookies()).set(GALLETA, token, { httpOnly: true, sameSite: 'lax', secure: GALLETA.startsWith('__Host-'), path: '/', expires: caduca })
}
export async function cerrarSesion() {
  const c = await cookies(), token = c.get(GALLETA)?.value
  if (token && hayBase()) await bd()`delete from yel3d.sesiones where token = ${huella(token)}`
  c.set(GALLETA, '', { httpOnly: true, sameSite: 'lax', secure: GALLETA.startsWith('__Host-'), path: '/', maxAge: 0 })
}
export const usuarioActual = cache(async (): Promise<Usuario | null> => {
  const token = (await cookies()).get(GALLETA)?.value
  if (!token || !hayBase()) return null
  await baseLista()
  const [u] = await bd()<Usuario[]>`select u.id, u.usuario from yel3d.sesiones s join yel3d.usuarios u on u.id = s.usuario_id where s.token = ${huella(token)} and s.caduca > now()`
  return u ? { ...u } : null
})
export async function exigir() {
  const u = await usuarioActual()
  if (!u) redirect('/entrar')
  return u
}
