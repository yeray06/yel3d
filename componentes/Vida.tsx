'use client'
import { useEffect, useState } from 'react'

const COLORES = ['#ffb3c6', '#ffd97d', '#98e8d8', '#a8d8f0', '#c8b4ff']

/** Lo que se mueve en toda la web: un emoji que cruza de vez en cuando y el hilo que deja el cursor. */
export function Vida({ emojis }: { emojis: string[] }) {
  useEffect(() => {
    const raiz = document.documentElement, calma = matchMedia('(prefers-reduced-motion: reduce)')
    const quieto = () => !!raiz.dataset.quieto || calma.matches || document.hidden

    // 1. Cada pocos segundos, un emoji cruza la pantalla de lado a lado.
    let i = 0
    const cruza = () => {
      if (quieto() || !emojis.length || document.querySelector('.cruza')) return
      const s = document.createElement('span'), va = i % 2 ? -1 : 1, alto = innerHeight * (0.2 + Math.random() * 0.6), ancho = innerWidth + 120
      s.className = 'cruza'; s.ariaHidden = 'true'; s.textContent = emojis[i++ % emojis.length]; s.style.top = `${alto}px`
      document.body.append(s)
      const paso = (k: number) => ({ transform: `translate(${va > 0 ? -60 + ancho * k : innerWidth + 60 - ancho * k}px, ${Math.sin(k * 9) * 38}px) rotate(${Math.sin(k * 9) * 16}deg)` })
      s.animate(Array.from({ length: 13 }, (_, k) => paso(k / 12)), { duration: 9000 + innerWidth * 2 }).onfinish = () => s.remove()
    }
    const primero = setTimeout(cruza, 2500), reloj = setInterval(cruza, 14000)

    // 2. El cursor es una boquilla (CSS) y deja un hilo de color que se va acortando.
    let fin = () => {}
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const l = document.createElement('canvas'), x = l.getContext('2d')!
      l.className = 'hilo-cursor'; l.ariaHidden = 'true'; document.body.append(l)
      let puntos: { x: number; y: number; t: number }[] = [], cuadro = 0, largo = 0
      const medir = () => { const d = Math.min(2, devicePixelRatio); l.width = innerWidth * d; l.height = innerHeight * d; x.scale(d, d); x.lineCap = 'round'; x.lineJoin = 'round' }
      const pintar = (t: number) => {
        puntos = puntos.filter((p) => t - p.t < 420)
        x.clearRect(0, 0, innerWidth, innerHeight)
        for (let k = 1; k < puntos.length; k++) {
          const a = puntos[k - 1], b = puntos[k]
          x.globalAlpha = Math.max(0, 1 - (t - b.t) / 420); x.lineWidth = 2 + 4 * (k / puntos.length)
          x.strokeStyle = COLORES[Math.floor(largo / 260) % COLORES.length]
          x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke()
        }
        cuadro = puntos.length ? requestAnimationFrame(pintar) : 0
      }
      const mover = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || quieto()) return
        const u = puntos.at(-1); if (u) largo += Math.hypot(e.clientX - u.x, e.clientY - u.y)
        puntos.push({ x: e.clientX, y: e.clientY, t: performance.now() })
        if (!cuadro) cuadro = requestAnimationFrame(pintar)
      }
      medir(); addEventListener('resize', medir); addEventListener('pointermove', mover, { passive: true })
      fin = () => { removeEventListener('resize', medir); removeEventListener('pointermove', mover); cancelAnimationFrame(cuadro); l.remove() }
    }
    // 3. El botón de dudas sale al bajar, para no tapar la portada.
    const bajar = () => { raiz.classList.toggle('bajado', scrollY > innerHeight * 0.7) }
    bajar(); addEventListener('scroll', bajar, { passive: true })
    return () => { removeEventListener('scroll', bajar); clearTimeout(primero); clearInterval(reloj); fin(); document.querySelectorAll('.cruza').forEach((s) => s.remove()) }
  }, [emojis])
  return <div hidden data-emojis={emojis.join(' ')} />
}

export function Parar() {
  const [quieto, setQuieto] = useState(false)
  useEffect(() => { try { if (localStorage.getItem('yel3d-quieto')) setQuieto(true) } catch {} }, [])
  useEffect(() => { if (quieto) document.documentElement.dataset.quieto = '1'; else delete document.documentElement.dataset.quieto }, [quieto])
  return <button type="button" className="enlace" aria-pressed={quieto} onClick={() => { const q = !quieto; setQuieto(q); try { if (q) localStorage.setItem('yel3d-quieto', '1'); else localStorage.removeItem('yel3d-quieto') } catch {} }}>{quieto ? 'Volver a mover las animaciones' : 'Parar las animaciones'}</button>
}
