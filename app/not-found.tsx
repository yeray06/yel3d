import Link from 'next/link'
import { Marca } from '@/componentes/Marca'
export const metadata = { title: 'Página no encontrada | YEL3D' }
export default function No() { return <main className="suelta"><Marca /><h1>Esta página no existe</h1><p>Puede que la pieza ya no esté en la tienda.</p><Link className="boton" href="/tienda">Ver la tienda</Link></main> }
