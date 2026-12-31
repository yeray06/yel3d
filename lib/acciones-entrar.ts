'use server'
import { redirect } from 'next/navigation'
import { baseLista, bd, hayBase } from './bd'
import { comprobarClave } from './clave.mjs'
import { pasarse, quienPide } from './limite'
import { abrirSesion, cerrarSesion, huella } from './sesion'

const MAL = 'El usuario o la contraseña no son correctos.'
const RELLENO = `${'A'.repeat(22)}.${'A'.repeat(43)}`

export async function entrar(_: { error?: string; usuario?: string }, form: FormData): Promise<{ error?: string; usuario?: string }> {
  const usuario = String(form.get('usuario') ?? '').trim().toLowerCase().slice(0, 80)
  const clave = String(form.get('clave') ?? '')
  if (!usuario || !clave || clave.length > 200) return { error: 'Escribe tu usuario y tu contraseña.', usuario }
  if (!hayBase()) return { error: 'La web aún no tiene base de datos conectada.', usuario }

  await baseLista()
  const sql = bd()
  const ip = await quienPide()
  const porUsuario = `u:${huella(usuario + '|' + ip)}`
  const porCuenta = `c:${huella(usuario)}`
  await sql`delete from yel3d.intentos where momento < now() - interval '15 minutes'`
  // En este orden: quien ya está frenado no suma en la cuenta, así nadie puede dejar fuera a Eva él solo.
  if ((await pasarse(`ip:${huella(ip)}`, 40)) || (await pasarse(porUsuario, 8)) || (await pasarse(porCuenta, 100)))
    return { error: 'Demasiados intentos. Espera 15 minutos y vuelve a probar.', usuario }

  const [u] = await sql`select id, clave from yel3d.usuarios where usuario = ${usuario}`
  // Si no existe se comprueba contra una clave falsa, para que tarde lo mismo.
  const bien = await comprobarClave(clave, u?.clave ?? RELLENO)
  if (!u || !bien) return { error: MAL, usuario }

  await sql`delete from yel3d.intentos where clave in (${porUsuario}, ${porCuenta})`
  await abrirSesion(u.id)
  redirect('/panel')
}

export async function salir() {
  await cerrarSesion()
  redirect('/entrar')
}
