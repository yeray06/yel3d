import { baseLista, bd, hayBase } from '@/lib/bd'
import { tipoImagen } from '@/lib/imagen'

/** `/foto/ID` es la grande y `/foto/ID-m` la pequeña. Una foto nunca cambia: si se sube otra, tiene otro ID. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const [, id, m] = /^([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})(-m)?$/.exec((await params).id) ?? []
  if (!hayBase() || !id) return new Response(null, { status: 404 })
  await baseLista()
  const sql = bd()
  const [f] = await sql<{ datos: Buffer }[]>`select ${m ? sql`coalesce(mini, datos)` : sql`datos`} as datos from yel3d.fotos where id = ${id}`
  if (!f) return new Response(null, { status: 404 })
  return new Response(new Uint8Array(f.datos), {
    headers: { 'Content-Type': tipoImagen(f.datos) ?? 'application/octet-stream', 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable', 'Content-Security-Policy': "default-src 'none'" },
  })
}
