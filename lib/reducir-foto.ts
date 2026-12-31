/** Reduce la foto en el propio móvil (y le quita la ubicación) antes de subirla: una grande y otra pequeña para las listas. */
export async function reducirFoto(f: Blob): Promise<{ foto: Blob; mini: Blob }> {
  const img = await createImageBitmap(f, { imageOrientation: 'from-image' })
  const hacer = (lado: number, tipo: string) => new Promise<Blob>((ok, mal) => {
    const k = Math.min(1, lado / Math.max(img.width, img.height))
    const lienzo = document.createElement('canvas')
    lienzo.width = Math.max(1, Math.round(img.width * k))
    lienzo.height = Math.max(1, Math.round(img.height * k))
    const x = lienzo.getContext('2d')!
    x.imageSmoothingQuality = 'high'
    x.fillStyle = '#fff'
    x.fillRect(0, 0, lienzo.width, lienzo.height)
    x.drawImage(img, 0, 0, lienzo.width, lienzo.height)
    lienzo.toBlob((b) => (b ? ok(b) : mal(new Error('foto'))), tipo, 0.8)
  })
  // Safari no sabe hacer WebP y devuelve un PNG enorme: ahí se usa JPG.
  const mini = await hacer(400, 'image/webp')
  const tipo = mini.type === 'image/webp' ? mini.type : 'image/jpeg'
  const dos = { foto: await hacer(1000, tipo), mini: mini.type === tipo ? mini : await hacer(400, tipo) }
  img.close()
  return dos
}
