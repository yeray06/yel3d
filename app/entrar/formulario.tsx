'use client'
import { useActionState } from 'react'
import { entrar } from '@/lib/acciones-entrar'

export function Formulario() {
  const [r, enviar, yendo] = useActionState(entrar, {})
  return (
    <form action={enviar}>
      <label className="campo"><span>Usuario</span><input name="usuario" autoComplete="username" autoCapitalize="none" spellCheck={false} required defaultValue={r.usuario} key={r.usuario} /></label>
      <label className="campo"><span>Contraseña</span><input name="clave" type="password" autoComplete="current-password" required /></label>
      <p role="alert">{r.error}</p>
      <button className="boton" disabled={yendo}>{yendo ? 'Entrando…' : 'Entrar'}</button>
    </form>
  )
}
