import { formaDe } from '@/lib/formas'
import { urlFoto, type Producto } from '@/lib/tipos'
import { Pieza } from './Pieza'

const TONOS = ['#ffb3c6', '#c8b4ff', '#98e8d8', '#ffd97d', '#a8d8f0']
export const tono = (p: Pick<Producto, 'slug'>) => TONOS[[...p.slug].reduce((n, l) => n + l.charCodeAt(0), 0) % 5]

/** La foto del producto; mientras no tenga, su dibujo por capas. */
export function Foto({ p, tam = '(min-width: 900px) 25vw, 50vw', pronto = false }: { p: Pick<Producto, 'slug' | 'nombre' | 'fotos'>; tam?: string; pronto?: boolean }) {
  const [f] = p.fotos
  return (
    <span className="foto" style={f ? undefined : { background: `color-mix(in oklab, ${tono(p)} 38%, #fff)` }}>
      {f
        ? <img src={urlFoto(f)} srcSet={`${urlFoto(f, true)} 400w, ${urlFoto(f)} 1000w`} sizes={tam} alt={p.nombre} width={600} height={600} loading={pronto ? 'eager' : 'lazy'} fetchPriority={pronto ? 'high' : undefined} decoding="async" />
        : <Pieza forma={formaDe(p.slug)} color={tono(p)} n={22} />}
    </span>
  )
}
