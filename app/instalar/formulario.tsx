'use client'
import { useActionState, useEffect, useState } from 'react'
import { instalar } from '@/lib/acciones-instalar'

export function Formulario() {
  const [r, enviar, yendo] = useActionState(instalar, {})
  const [enlace, setEnlace] = useState('')
  useEffect(() => setEnlace(location.hash.slice(1)), [])
  return (
    <form action={enviar}>
      <input type="hidden" name="enlace" value={enlace} />
      <label className="campo"><span>Usuario</span><input name="usuario" autoComplete="username" autoCapitalize="none" spellCheck={false} required defaultValue={r.usuario} key={r.usuario} /></label>
      <label className="campo"><span>Contraseña</span><small>Al menos 10 caracteres.</small><input name="clave" type="password" autoComplete="new-password" minLength={10} required /></label>
      <label className="campo"><span>Repite la contraseña</span><input name="repetida" type="password" autoComplete="new-password" required /></label>
      <p role="alert">{r.error}</p>
      <button className="boton" disabled={yendo}>{yendo ? 'Creando…' : 'Crear mi acceso'}</button>
      <p className="nota">Guárdala bien: con ella cambias los productos y los precios de la tienda.</p>
    </form>
  )
}
