import Link from 'next/link'
import { EnlacePedido } from '@/componentes/EnlacePedido'
import { Marca } from '@/componentes/Marca'
import { escaparate } from '@/lib/bd'
import { whatsapp } from '@/lib/pedido'
import { telefono } from '@/lib/tipos'

export const revalidate = 86400

export default async function Web({ children }: { children: React.ReactNode }) {
  const { ajustes: a } = await escaparate()
  return (
    <>
      <a className="saltar" href="#contenido">Ir al contenido</a>
      {a.aviso && <p className="aviso">{a.aviso}</p>}
      <header className="cabecera"><div className="ancho">
        <Marca />
        <nav aria-label="Principal"><Link href="/tienda">Tienda</Link><Link href="/#como" className="solo-ancho">Cómo se pide</Link><Link href="/#eva" className="solo-ancho">Quién lo hace</Link><EnlacePedido /></nav>
      </div></header>
      <main id="contenido">{children}</main>
      <footer className="pie"><div className="ancho">
        <div><Marca /><p>Impresión 3D por encargo.<br />{a.plazo}.</p></div>
        <address>
          <a href={whatsapp(a, 'Hola, YEL3D.')} target="_blank" rel="noopener">WhatsApp {telefono(a.whatsapp)}</a>
          <a href={`mailto:${a.correo}`}>{a.correo}</a>
        </address>
        <nav aria-label="Redes">
          {a.instagram && <a href={a.instagram} target="_blank" rel="noopener">Instagram</a>}{a.tiktok && <a href={a.tiktok} target="_blank" rel="noopener">TikTok</a>}{a.facebook && <a href={a.facebook} target="_blank" rel="noopener">Facebook</a>}
        </nav>
        <nav aria-label="Información"><Link href="/devoluciones">Pedidos y devoluciones</Link><Link href="/privacidad">Privacidad y cookies</Link><Link href="/aviso-legal">Aviso legal</Link></nav>
        <p className="firma">Web de <a href="https://dominant.es/" target="_blank" rel="noopener">Dominant System</a></p>
      </div></footer>
    </>
  )
}
