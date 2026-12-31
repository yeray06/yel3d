'use server'
import { timingSafeEqual } from 'node:crypto'
import { redirect } from 'next/navigation'
import { baseLista, bd, hayBase } from './bd'
import { cifrarClave } from './clave.mjs'
import { abrirSesion, huella } from './sesion'
import { usuarioValido } from './slug'

// Huella del enlace de instalación. El enlace solo lo tiene el dueño y deja de valer al crear el administrador.
const ENLACE = 'cb73d98eef3822e2cc9a8514912946357524c58a9bb7b992b920eaca1f5f4fbc'

export async function instalar(_: { error?: string; usuario?: string }, form: FormData): Promise<{ error?: string; usuario?: string }> {
  const usuario = String(form.get('usuario') ?? '').trim().toLowerCase()
  const clave = String(form.get('clave') ?? '')
  const mal = (error: string) => ({ error, usuario })
  if (!hayBase()) return mal('La web no encuentra su base de datos.')
  if (!timingSafeEqual(Buffer.from(huella(String(form.get('enlace') ?? ''))), Buffer.from(ENLACE)))
    return mal('Este enlace no está completo. Abre el enlace de instalación tal como te llegó.')
  if (!usuarioValido(usuario)) return mal('El usuario lleva entre 3 y 40 letras sin acento, números, puntos o guiones.')
  if (clave.length < 10 || clave.length > 200) return mal('La contraseña necesita al menos 10 caracteres.')
  if (clave !== form.get('repetida')) return mal('Las dos contraseñas no coinciden.')
  await baseLista()
  const hash = await cifrarClave(clave)
  const id = await bd().begin(async (sql) => {
    await sql`select pg_advisory_xact_lock(7202615)`
    const [ya] = await sql`select 1 from yel3d.usuarios where rol = 'admin'`
    if (ya) return null
    const [u] = await sql`insert into yel3d.usuarios (usuario, clave, rol) values (${usuario}, ${hash}, 'admin') returning id`
    return u.id as string
  })
  if (!id) return mal('El acceso ya está creado. Entra con tu usuario.')
  await abrirSesion(id)
  redirect('/panel')
}
