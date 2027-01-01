'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import { Foto } from '@/componentes/Foto'
import { Marca } from '@/componentes/Marca'
import { salir } from '@/lib/acciones-entrar'
import { borrarCategoria, borrarProducto, cambiarMiClave, guardarAjustes, guardarCategoria, guardarProducto, ordenar, subirFoto } from '@/lib/acciones-panel'
import { reducirFoto } from '@/lib/reducir-foto'
import { ETIQUETAS, PARA, precioDe, urlFoto, type Ajustes, type Categoria, type Producto, type Resultado, type Tienda } from '@/lib/tipos'

const PARTES = ['Productos', 'Categorías', 'Datos de la tienda', 'Contraseña'] as const
type Hacer = (f: () => Promise<Resultado>) => Promise<string | null>
const mover = <T,>(l: T[], i: number, a: number) => { const v = [...l]; const [x] = v.splice(i, 1); v.splice(a, 0, x); return v }

export function Panel({ inicial: t }: { inicial: Tienda }) {
  const [parte, setParte] = useState<(typeof PARTES)[number]>('Productos')
  const [aviso, setAviso] = useState<{ ok: boolean; t: string } | null>(null)
  const [, empezar] = useTransition()
  const router = useRouter()
  useEffect(() => { if (aviso?.ok) { const r = setTimeout(() => setAviso(null), 3500); return () => clearTimeout(r) } }, [aviso])
  /** Ejecuta una acción, avisa de cómo ha ido y trae los datos nuevos. Devuelve el error, si lo hay. */
  const hacer: Hacer = async (f) => {
    let r: Resultado
    try { r = await f() } catch { r = { ok: false, error: 'No hay conexión. Inténtalo otra vez.' } }
    setAviso(r.ok ? { ok: true, t: 'Guardado. Ya se ve en la web.' } : { ok: false, t: r.error })
    if (r.ok) empezar(() => router.refresh())
    return r.ok ? null : r.error
  }
  return (
    <div className="panel">
      <header><Marca a="/panel" /><span><a href="/" target="_blank">Ver la web</a><form action={salir}><button className="enlace">Salir</button></form></span></header>
      <nav aria-label="Partes del panel">{PARTES.map((x) => <button key={x} aria-current={x === parte ? 'page' : undefined} onClick={() => setParte(x)}>{x}</button>)}</nav>
      <main>
        {parte === 'Productos' && <Productos t={t} hacer={hacer} />}
        {parte === 'Categorías' && <Categorias t={t} hacer={hacer} />}
        {parte === 'Datos de la tienda' && <Datos a={t.ajustes} hacer={hacer} />}
        {parte === 'Contraseña' && <Clave hacer={hacer} />}
      </main>
      <p className={`estado ${aviso ? (aviso.ok ? 'bien' : 'mal') : ''}`} role="status">{aviso?.t}{aviso && !aviso.ok && <button className="enlace" onClick={() => setAviso(null)}>Cerrar</button>}</p>
    </div>
  )
}

const nuevo = (t: Tienda): Producto => ({
  id: crypto.randomUUID(), slug: '', nombre: '', categoria_id: t.categorias[0]?.id ?? '', descripcion: '', precio: null, desde: false, fotos: [], colores: t.ajustes.colores.map((c) => c.n),
  texto: false, medidas: '', material: '', enlace: '', boton: '', destacado: false, etiqueta: '', para: [], visible: true, agotado: false,
})

function Productos({ t, hacer }: { t: Tienda; hacer: Hacer }) {
  const [abierto, setAbierto] = useState<Producto | null>(null)
  if (abierto) return <Editor key={abierto.id} p={abierto} t={t} hacer={hacer} cerrar={() => { setAbierto(null); scrollTo(0, 0) }} />
  return (
    <>
      <div className="p-cabeza"><h1>Productos</h1><button className="boton" disabled={!t.categorias.length} onClick={() => { setAbierto(nuevo(t)); scrollTo(0, 0) }}>Añadir un producto</button></div>
      <p className="nota">Toca uno para cambiarlo. Salen en la web en este orden.</p>
      <ul className="lista">{t.productos.map((p, i) => (
        <li key={p.id}>
          <button className="l-abrir" onClick={() => { setAbierto(p); scrollTo(0, 0) }}>
            <Foto p={p} tam="72px" />
            <span><b>{p.nombre}</b><small>{precioDe(p)}, {t.categorias.find((c) => c.id === p.categoria_id)?.nombre.toLowerCase()}</small>
              {(!p.visible || p.agotado || p.destacado || !p.fotos.length) && <small className="marcas">{!p.visible && <i>Oculto</i>}{p.agotado && <i>Agotado</i>}{p.destacado && <i>En portada</i>}{!p.fotos.length && <i>Sin foto</i>}</small>}</span>
          </button>
          <Flechas i={i} de={t.productos} nombre={p.nombre} hacer={hacer} que="productos" />
        </li>
      ))}</ul>
    </>
  )
}

function Flechas({ i, de, nombre, hacer, que }: { i: number; de: { id: string }[]; nombre: string; hacer: Hacer; que: 'productos' | 'categorias' }) {
  const a = (k: number) => hacer(() => ordenar(que, mover(de, i, k).map((x) => x.id)))
  return <span className="flechas"><button disabled={!i} onClick={() => a(i - 1)} aria-label={`Subir ${nombre}`}>↑</button><button disabled={i === de.length - 1} onClick={() => a(i + 1)} aria-label={`Bajar ${nombre}`}>↓</button></span>
}

const Campo = ({ n, ayuda, children }: { n: string; ayuda?: string; children: React.ReactNode }) => <label className="campo"><span>{n}</span>{ayuda && <small>{ayuda}</small>}{children}</label>
const Si = ({ n, ayuda, v, pon }: { n: string; ayuda?: string; v: boolean; pon: (v: boolean) => void }) => <label className="si"><input type="checkbox" checked={v} onChange={(e) => pon(e.target.checked)} /><span>{n}{ayuda && <small>{ayuda}</small>}</span></label>

function Editor({ p, t, hacer, cerrar }: { p: Producto; t: Tienda; hacer: Hacer; cerrar: () => void }) {
  const [d, setD] = useState(p)
  const [precio, setPrecio] = useState(p.precio === null ? '' : (p.precio / 100).toFixed(2).replace('.', ','))
  const [propio, setPropio] = useState(!!p.enlace)
  const [error, setError] = useState('')
  const [yendo, setYendo] = useState(false)
  const [subiendo, setSubiendo] = useState(0)
  const [borrar, setBorrar] = useState(false)
  const archivo = useRef<HTMLInputElement>(null)
  const es = !!p.slug
  const pon = (x: Partial<Producto>) => setD((v) => ({ ...v, ...x }))
  const cambiado = JSON.stringify(d) !== JSON.stringify(p) || precio !== (p.precio === null ? '' : (p.precio / 100).toFixed(2).replace('.', ','))
  useEffect(() => {
    if (!cambiado) return
    const f = (e: BeforeUnloadEvent) => e.preventDefault()
    addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f)
  }, [cambiado])

  async function fotos(lista: FileList | null) {
    if (!lista?.length) return
    setError('')
    const caben = [...lista].slice(0, 8 - d.fotos.length)
    setSubiendo(caben.length)
    for (const f of caben) {
      try {
        const { foto, mini } = await reducirFoto(f), form = new FormData()
        form.set('foto', foto); form.set('mini', mini)
        const r = await subirFoto(form)
        if (r.ok) setD((v) => ({ ...v, fotos: [...v.fotos, r.id] })); else setError(r.error)
      } catch { setError('No se ha podido leer esa foto. Prueba con otra o hazle una captura.') }
      setSubiendo((n) => n - 1)
    }
    if (archivo.current) archivo.current.value = ''
  }
  async function guardar(e: React.FormEvent) {
    e.preventDefault()
    const limpio = precio.replace(/[€\s]/g, '').replace(',', '.')
    if (limpio && !/^\d{1,4}(\.\d{1,2})?$/.test(limpio)) return setError('El precio se escribe así: 12,99')
    if (propio && !d.enlace.trim()) return setError('Pega el enlace del botón, o elige WhatsApp.')
    setError(''); setYendo(true)
    const { slug: _, ...resto } = d
    const mal = await hacer(() => guardarProducto({ ...resto, enlace: propio ? d.enlace : '', precio: limpio ? Math.round(Number(limpio) * 100) : null }))
    setYendo(false)
    if (mal) setError(mal); else cerrar()
  }
  return (
    <form className="editor" onSubmit={guardar}>
      <button type="button" className="enlace" onClick={() => { if (!cambiado || confirm('Hay cambios sin guardar. ¿Salir y perderlos?')) cerrar() }}>Volver a los productos</button>
      <h1>{es ? p.nombre : 'Producto nuevo'}</h1>

      <section><h2>Fotos</h2>
        <p className="nota">La primera es la que sale en la tienda. Quedan mejor cuadradas, con luz de día y fondo liso. Haz una con la pieza en la mano: así se ve el tamaño.</p>
        {d.fotos.length > 0 && <ul className="e-fotos">{d.fotos.map((f, i) => <li key={f}><img src={urlFoto(f, true)} alt={`Foto ${i + 1}`} width={120} height={120} />
          <span>{i > 0 && <button type="button" onClick={() => pon({ fotos: mover(d.fotos, i, 0) })}>Poner la primera</button>}<button type="button" onClick={() => pon({ fotos: d.fotos.filter((x) => x !== f) })}>Quitar</button></span></li>)}</ul>}
        <input ref={archivo} id="fotos" className="oculto" type="file" accept="image/*" multiple disabled={!!subiendo || d.fotos.length >= 8} onChange={(e) => fotos(e.target.files)} />
        <label htmlFor="fotos" className="boton claro">{subiendo ? `Subiendo ${subiendo}…` : d.fotos.length >= 8 ? 'Ya hay 8 fotos' : 'Añadir fotos'}</label>
      </section>

      <section><h2>Lo principal</h2>
        <Campo n="Nombre"><input value={d.nombre} maxLength={80} required onChange={(e) => pon({ nombre: e.target.value })} /></Campo>
        <Campo n="Precio en euros" ayuda="Si lo dejas vacío saldrá «Precio a consultar»."><input value={precio} inputMode="decimal" placeholder="12,99" onChange={(e) => setPrecio(e.target.value)} /></Campo>
        <Si n="Poner «Desde» delante del precio" v={d.desde} pon={(desde) => pon({ desde })} />
        <Campo n="Categoría"><select value={d.categoria_id} onChange={(e) => pon({ categoria_id: e.target.value })}>{t.categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></Campo>
        <Campo n="Descripción"><textarea value={d.descripcion} maxLength={1200} onChange={(e) => pon({ descripcion: e.target.value })} /></Campo>
        <div className="dos"><Campo n="Medidas"><input value={d.medidas} maxLength={80} placeholder="12 x 8 x 5 cm" onChange={(e) => pon({ medidas: e.target.value })} /></Campo><Campo n="Material"><input value={d.material} maxLength={80} placeholder="PLA" onChange={(e) => pon({ material: e.target.value })} /></Campo></div>
      </section>

      <section><h2>Lo que elige el cliente</h2>
        <fieldset className="e-colores"><legend>Colores disponibles</legend>{t.ajustes.colores.map((c) => (
          <label key={c.n}><input type="checkbox" checked={d.colores.includes(c.n)} onChange={(e) => pon({ colores: e.target.checked ? [...d.colores, c.n] : d.colores.filter((x) => x !== c.n) })} /><i style={{ background: c.c }} />{c.n}</label>))}</fieldset>
        <Si n="Puede escribir un nombre, una fecha o un mensaje" v={d.texto} pon={(texto) => pon({ texto })} />
      </section>

      <section><h2>El botón</h2>
        <fieldset className="opciones"><legend className="oculto">A dónde lleva el botón</legend>
          <label className="si"><input type="radio" name="boton" checked={!propio} onChange={() => setPropio(false)} /><span>{t.ajustes.enlace ? 'Al enlace general de la tienda' : 'A tu WhatsApp, con el pedido escrito'}<small>Es lo que hacen todos si no tocas nada.</small></span></label>
          <label className="si"><input type="radio" name="boton" checked={propio} onChange={() => setPropio(true)} /><span>A otro enlace<small>Por ejemplo Etsy, Wallapop o un enlace de pago.</small></span></label>
        </fieldset>
        {propio && <Campo n="Enlace"><input type="url" value={d.enlace} placeholder="https://" onChange={(e) => pon({ enlace: e.target.value })} /></Campo>}
        <Campo n="Texto del botón" ayuda="Vacío: «Pedir por WhatsApp», o «Comprar» si lleva a otro enlace."><input value={d.boton} maxLength={30} onChange={(e) => pon({ boton: e.target.value })} /></Campo>
      </section>

      <section><h2>Dónde sale</h2>
        <Si n="Se ve en la web" v={d.visible} pon={(visible) => pon({ visible })} />
        <Si n="En la portada" ayuda="Salen los cinco primeros que tengan esto marcado." v={d.destacado} pon={(destacado) => pon({ destacado })} />
        <Campo n="Cartelito sobre la foto"><select value={d.etiqueta} onChange={(e) => pon({ etiqueta: e.target.value })}>{ETIQUETAS.map((x) => <option key={x} value={x}>{x || 'Ninguno'}</option>)}</select></Campo>
        <fieldset className="e-colores"><legend>¿Para quién es?</legend>{PARA.map((x) => <label key={x.id}><input type="checkbox" checked={d.para.includes(x.id)} onChange={(e) => pon({ para: e.target.checked ? [...d.para, x.id] : d.para.filter((y) => y !== x.id) })} />{x.nombre}</label>)}</fieldset>
        <Si n="Agotado" ayuda="Se sigue viendo, pero no se puede pedir." v={d.agotado} pon={(agotado) => pon({ agotado })} />
      </section>

      <div className="e-guardar"><p role="alert">{error}</p><button className="boton" disabled={yendo || !!subiendo}>{yendo ? 'Guardando…' : 'Guardar'}</button></div>
      {es && <div className="e-borrar">{borrar
        ? <><p>Se borra para siempre, con sus fotos. Si solo quieres quitarlo un tiempo, desmarca «Se ve en la web».</p><button type="button" className="boton peligro" onClick={async () => { if (!(await hacer(() => borrarProducto(p.id)))) cerrar() }}>Borrar para siempre</button><button type="button" className="enlace" onClick={() => setBorrar(false)}>No borrar</button></>
        : <button type="button" className="enlace" onClick={() => setBorrar(true)}>Borrar este producto</button>}</div>}
    </form>
  )
}

function Categorias({ t, hacer }: { t: Tienda; hacer: Hacer }) {
  const [nueva, setNueva] = useState(0)
  return (
    <>
      <h1>Categorías</h1>
      <p className="nota">Una categoría sin productos no sale en la web.</p>
      <ul className="lista cats">{t.categorias.map((c, i) => <li key={c.id}><UnaCategoria c={c} hacer={hacer} n={t.productos.filter((p) => p.categoria_id === c.id).length} /><Flechas i={i} de={t.categorias} nombre={c.nombre} hacer={hacer} que="categorias" /></li>)}</ul>
      <h2>Añadir una categoría</h2>
      <UnaCategoria key={nueva} hacer={hacer} hecha={() => setNueva((n) => n + 1)} />
    </>
  )
}
function UnaCategoria({ c, n = 0, hacer, hecha }: { c?: Categoria; n?: number; hacer: Hacer; hecha?: () => void }) {
  const [nombre, setNombre] = useState(c?.nombre ?? ''), [frase, setFrase] = useState(c?.frase ?? '')
  const igual = nombre === (c?.nombre ?? '') && frase === (c?.frase ?? '')
  return (
    <form className="cat" onSubmit={async (e) => { e.preventDefault(); if (!(await hacer(() => guardarCategoria({ id: c?.id ?? crypto.randomUUID(), nombre, frase })))) hecha?.() }}>
      <Campo n="Nombre"><input value={nombre} maxLength={40} required onChange={(e) => setNombre(e.target.value)} /></Campo>
      <Campo n="Frase corta"><input value={frase} maxLength={140} onChange={(e) => setFrase(e.target.value)} /></Campo>
      <div>{(!c || !igual) && <button className="boton claro">{c ? 'Guardar' : 'Añadir'}</button>}
        {c && igual && (n ? <small>{n === 1 ? '1 producto' : `${n} productos`}</small> : <button type="button" className="enlace" onClick={() => hacer(() => borrarCategoria(c.id))}>Borrar, está vacía</button>)}</div>
    </form>
  )
}

function Datos({ a, hacer }: { a: Ajustes; hacer: Hacer }) {
  const [d, setD] = useState(a)
  const [yendo, setYendo] = useState(false)
  const [error, setError] = useState('')
  const campo = (k: Exclude<keyof Ajustes, 'colores' | 'campana' | 'resenas'>, n: string, ayuda?: string, mas: React.InputHTMLAttributes<HTMLInputElement> = {}) => <Campo n={n} ayuda={ayuda}><input value={d[k]} onChange={(e) => setD({ ...d, [k]: e.target.value })} {...mas} /></Campo>
  const camp = (k: keyof Ajustes['campana'], n: string, ayuda?: string, mas: React.InputHTMLAttributes<HTMLInputElement> = {}) => <Campo n={n} ayuda={ayuda}><input value={d.campana[k]} onChange={(e) => setD({ ...d, campana: { ...d.campana, [k]: e.target.value } })} {...mas} /></Campo>
  const res = (i: number, x: Partial<Ajustes['resenas'][number]>) => setD({ ...d, resenas: d.resenas.map((y, k) => (k === i ? { ...y, ...x } : y)) })
  return (
    <form className="editor" onSubmit={async (e) => { e.preventDefault(); setYendo(true); setError((await hacer(() => guardarAjustes(d))) ?? ''); setYendo(false) }}>
      <h1>Datos de la tienda</h1>
      <section><h2>Dónde te llegan los pedidos</h2>
        {campo('whatsapp', 'WhatsApp', 'Aquí llegan todos los pedidos.', { inputMode: 'tel', required: true })}
        {campo('enlace', 'Enlace general de los botones', 'Déjalo vacío para que los pedidos lleguen por WhatsApp. Si pones un enlace, todos los productos llevarán ahí, menos los que tengan el suyo.', { type: 'url', placeholder: 'https://' })}
        {campo('correo', 'Correo', undefined, { type: 'email', required: true })}
      </section>
      <section><h2>Redes</h2>{campo('instagram', 'Instagram', undefined, { type: 'url' })}{campo('tiktok', 'TikTok', undefined, { type: 'url' })}{campo('facebook', 'Facebook', undefined, { type: 'url' })}</section>
      <section><h2>Textos de la web</h2>
        {campo('aviso', 'Aviso arriba del todo', 'Para vacaciones, ofertas o plazos de Navidad. Vacío, no sale.', { maxLength: 140 })}
        {campo('plazo', 'Plazo de entrega', undefined, { maxLength: 60 })}
        {campo('envio', 'Precio del envío', 'Por ejemplo: 4,50 € a toda España. Ponlo: no saber lo que cuesta el envío es de lo que más ventas quita.', { maxLength: 140 })}
        <Campo n="Sobre ti"><textarea value={d.sobre} maxLength={900} onChange={(e) => setD({ ...d, sobre: e.target.value })} /></Campo>
        {campo('cifras', 'Tus cifras', 'Pon solo las que puedas demostrar.', { maxLength: 200 })}
        {campo('opiniones', 'Enlace a tus opiniones', 'Donde se vea la valoración: Google, Etsy, Wallapop…', { type: 'url', placeholder: 'https://' })}
      </section>
      <section><h2>Campaña</h2><p className="nota">El bloque grande de la portada para San Valentín, el Día de la Madre, Navidad… Sin título, no sale.</p>
        {camp('titulo', 'Título', undefined, { maxLength: 60 })}
        <Campo n="Texto"><textarea value={d.campana.texto} maxLength={220} onChange={(e) => setD({ ...d, campana: { ...d.campana, texto: e.target.value } })} /></Campo>
        <div className="dos">{camp('boton', 'Botón', undefined, { maxLength: 30 })}{camp('hasta', 'Quitar después del', undefined, { type: 'date' })}</div>
        {camp('enlace', 'A dónde lleva', 'Copia la dirección de la página de tu tienda.')}
      </section>
      <section><h2>Opiniones de clientes</h2><p className="nota">Solo mensajes de verdad, de gente que te ha comprado y te ha dicho que sí a publicarlos. Inventarlas está multado.</p>
        {d.resenas.map((x, i) => <fieldset key={i} className="e-resena"><legend>Opinión {i + 1}</legend>
          <Campo n="Lo que dijo"><textarea value={x.texto} maxLength={400} onChange={(e) => res(i, { texto: e.target.value })} /></Campo>
          <div className="dos"><Campo n="Nombre"><input value={x.nombre} maxLength={40} onChange={(e) => res(i, { nombre: e.target.value })} /></Campo><Campo n="Qué compró"><input value={x.pieza} maxLength={80} onChange={(e) => res(i, { pieza: e.target.value })} /></Campo></div>
          <button type="button" className="enlace" onClick={() => setD({ ...d, resenas: d.resenas.filter((_, k) => k !== i) })}>Quitar</button></fieldset>)}
        <button type="button" className="boton claro" onClick={() => setD({ ...d, resenas: [...d.resenas, { nombre: '', texto: '', pieza: '' }] })}>Añadir una opinión</button>
      </section>
      <section><h2>Emojis que pasan por la web</h2>{campo('emojis', 'Emojis', 'Hasta 16, sin separar. Cámbialos en Navidad o Halloween. Vacío, no pasa ninguno.', { maxLength: 60 })}</section>
      <section><h2>Colores que tienes</h2>
        <ul className="e-tintas">{d.colores.map((c, i) => <li key={i}>
          <input type="color" value={c.c} aria-label={`Tono de ${c.n || 'color nuevo'}`} onChange={(e) => setD({ ...d, colores: d.colores.map((x, k) => (k === i ? { ...x, c: e.target.value } : x)) })} />
          {a.colores.some((x) => x.n === c.n && x === c) || a.colores.some((x) => x.n === c.n) ? <span>{c.n}</span> : <input value={c.n} maxLength={30} aria-label="Nombre del color" placeholder="Nombre" onChange={(e) => setD({ ...d, colores: d.colores.map((x, k) => (k === i ? { ...x, n: e.target.value } : x)) })} />}
          <button type="button" className="enlace" onClick={() => setD({ ...d, colores: d.colores.filter((_, k) => k !== i) })} aria-label={`Quitar ${c.n}`}>Quitar</button></li>)}</ul>
        <button type="button" className="boton claro" onClick={() => setD({ ...d, colores: [...d.colores, { n: '', c: '#ff9e80' }] })}>Añadir un color</button>
        <p className="nota">Después, marca en cada producto los que quieras ofrecer.</p>
      </section>
      <section><h2>Datos legales</h2><p className="nota">Salen en el aviso legal. La ley los pide a cualquier web que vende.</p>{campo('titular', 'Nombre y apellidos')}{campo('nif', 'NIF')}{campo('domicilio', 'Domicilio')}</section>
      <div className="e-guardar"><p role="alert">{error}</p><button className="boton" disabled={yendo}>{yendo ? 'Guardando…' : 'Guardar'}</button></div>
    </form>
  )
}

function Clave({ hacer }: { hacer: Hacer }) {
  return (
    <form className="editor" onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget, d = new FormData(f); if (!(await hacer(() => cambiarMiClave(String(d.get('actual')), String(d.get('nueva')))))) f.reset() }}>
      <h1>Contraseña</h1><section>
        <Campo n="La de ahora"><input name="actual" type="password" autoComplete="current-password" required /></Campo>
        <Campo n="La nueva" ayuda="Al menos 10 caracteres. Se cerrará la sesión en los demás móviles."><input name="nueva" type="password" autoComplete="new-password" minLength={10} required /></Campo>
        <button className="boton">Cambiar la contraseña</button></section>
    </form>
  )
}
