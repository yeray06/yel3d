import Link from 'next/link'
import { EnlacePedido } from '@/componentes/EnlacePedido'
import { Marca } from '@/componentes/Marca'
import { Parar, Vida } from '@/componentes/Vida'
import { escaparate } from '@/lib/bd'
import { whatsapp } from '@/lib/pedido'
import { separarEmojis, telefono } from '@/lib/tipos'

export const revalidate = 86400

export default async function Web({ children }: { children: React.ReactNode }) {
  const { ajustes: a } = await escaparate()
  return (
    <>
      <Vida emojis={separarEmojis(a.emojis)} />
      <a className="saltar" href="#contenido">Ir al contenido</a>
      {a.aviso && <p className="aviso">{a.aviso}</p>}
      <header className="cabecera"><div className="ancho">
        <Marca />
        <nav aria-label="Principal"><Link href="/tienda">Tienda</Link><Link href="/#para-quien" className="solo-ancho">Regalos</Link><Link href="/#como" className="solo-ancho">Cómo se pide</Link><Link href="/#dudas" className="solo-ancho">Dudas</Link><EnlacePedido /></nav>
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
        <div className="firma"><p>Web de <a href="https://dominant.es/" target="_blank" rel="noopener">Dominant System</a></p><Parar /></div>
      </div></footer>
      <a className="flota" href={whatsapp(a, 'Hola, YEL3D. Tengo una duda: ')} target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Zm-4 8h8v1.8H8Zm0-3h8v1.8H8Z" /></svg><span>¿Dudas?</span></a>
    </>
  )
}
