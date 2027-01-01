/** Un puñado de emojis que saltan desde un botón. Solo si la persona no ha parado las animaciones. */
export function celebrar(desde: HTMLElement) {
  if (document.documentElement.dataset.quieto || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const r = desde.getBoundingClientRect(), lista = (document.querySelector<HTMLElement>('[data-emojis]')?.dataset.emojis ?? '💜 ⭐ ✨').split(' ')
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('span')
    s.className = 'salta'; s.ariaHidden = 'true'; s.textContent = lista[i % lista.length]
    s.style.left = `${r.left + r.width / 2}px`; s.style.top = `${r.top + r.height / 2}px`
    document.body.append(s)
    const a = -Math.PI * (0.12 + Math.random() * 0.76), d = 90 + Math.random() * 130, x = Math.cos(a) * d, y = Math.sin(a) * d
    s.animate([{ transform: 'translate(-50%,-50%) scale(.3)' }, { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(1.1) rotate(${x / 3}deg)`, opacity: 1, offset: 0.45 }, { transform: `translate(calc(-50% + ${x * 1.25}px), calc(-50% + ${y + 190}px)) scale(.9) rotate(${x}deg)`, opacity: 0 }],
      { duration: 1100 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => s.remove()
  }
}
