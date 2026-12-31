import { randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const derivar = promisify(scrypt)
const N = 32768
const OPC = { N, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }

export async function cifrarClave(clave) {
  const sal = randomBytes(16)
  const hash = await derivar(clave.normalize('NFKC'), sal, 32, OPC)
  return `${sal.toString('base64url')}.${hash.toString('base64url')}`
}

export async function comprobarClave(clave, guardada) {
  const [sal, hash] = guardada.split('.').map((x) => Buffer.from(x, 'base64url'))
  const probado = await derivar(clave.normalize('NFKC'), sal, 32, OPC)
  return probado.length === hash.length && timingSafeEqual(probado, hash)
}

/** Clave fácil de dictar por teléfono: sin 0/o, 1/l ni mayúsculas. */
export function generarClave() {
  const letras = 'abcdefghjkmnpqrstuvwxyz23456789'
  const trozo = () => Array.from({ length: 4 }, () => letras[randomInt(letras.length)]).join('')
  return `${trozo()}-${trozo()}-${trozo()}`
}
