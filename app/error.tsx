'use client'
export default function Fallo({ reset }: { reset: () => void }) { return <main className="suelta"><h1>La página no ha cargado</h1><p>Suele ser algo de un momento. Vuelve a intentarlo.</p><button className="boton" onClick={reset}>Volver a cargar</button></main> }
