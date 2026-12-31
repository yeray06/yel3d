import Link from 'next/link'

export const Simbolo = () => (
  <svg viewBox="4 2 92 96" aria-hidden="true">
    <path fill="#ffb3c6" d="M8 36 22 28 50 52V97L36 89V60Z" /><path fill="#98e8d8" d="M92 36 78 28 50 52V97L64 89V60Z" />
    <path fill="#ffd97d" d="M50 3 68 13 50 23 32 13Z" /><path fill="#c8b4ff" d="M32 13 50 23V45L32 35Z" /><path fill="#a8d8f0" d="M68 13 50 23V45L68 35Z" />
  </svg>
)
export const Marca = ({ a = '/' }: { a?: string }) => <Link className="marca" href={a} aria-label="YEL3D, inicio"><Simbolo /><span>YEL3D</span></Link>
