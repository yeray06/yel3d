// Recorrido completo contra una web en marcha con base de datos DE PRUEBAS (la cambia).
//   URL=http://localhost:3300 ADMIN_USER=… ADMIN_PASSWORD=… CHROME=… npm test
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'

const U = process.env.URL ?? 'http://localhost:3000', CAP = process.env.CAPTURAS
if (!/localhost|127\.0\.0\.1/.test(U)) throw new Error('Solo contra la copia local.')
if (CAP) mkdirSync(CAP, { recursive: true })
const nav = await chromium.launch({ executablePath: process.env.CHROME })
const fallos = []
const nuevo = async (ancho = 390) => { const p = await (await nav.newContext({ viewport: { width: ancho, height: 844 }, locale: 'es-ES' })).newPage(); p.on('pageerror', (e) => fallos.push(String(e))); p.on('console', (m) => m.type() === 'error' && !/401|404/.test(m.text()) && fallos.push(m.text())); return p }
const foto = (p, n) => CAP && p.screenshot({ path: `${CAP}/${n}.png`, fullPage: true })
let n = 0
const ok = (t) => console.log(`${++n}. ${t}`)
const texto = async (l) => new URL(await l.getAttribute('href')).searchParams.get('text')

const v = await nuevo()
await v.goto(U)
await v.getByLabel('Nombre').fill('Martina'); await v.locator('.p-mandos label[title=Menta]').click()
await v.getByRole('link', { name: /Pedir esta cajita/ }).click(); await v.waitForURL('**/producto/cajita*')
await v.waitForFunction(() => document.querySelector('.pedir .campo input')?.value === 'Martina')
await v.getByLabel('Una más').click()
const wa = v.locator('.pedir > a.boton'), m = await texto(wa)
assert.match(m, /2 x Cajita corazón personalizada \(11,99.€ cada uno\)\nColor: Menta\nTexto: Martina/); assert.match(await wa.getAttribute('href'), /^https:\/\/wa\.me\/34647893973\?/)
await v.getByLabel('Es para regalar').check(); assert.match(await texto(wa), /Es para regalar\.$/)
ok('De la portada a WhatsApp con color, nombre, cantidad y «es para regalar»')
await v.evaluate(() => scrollTo(0, 1400)); await v.locator('.barra:not(.fuera)').waitFor(); await v.evaluate(() => scrollTo(0, 0)); ok('El botón de pedir se queda a mano al bajar')
await v.getByRole('button', { name: /Añadir al pedido/ }).click()
await v.goto(`${U}/producto/macetero-geometrico`); await v.getByRole('button', { name: /Añadir al pedido/ }).click(); await v.getByRole('link', { name: 'Ver el pedido' }).click()
await v.locator('.total', { hasText: '32,97' }).waitFor(); assert.match(await texto(v.getByRole('link', { name: 'Pedir por WhatsApp' })), /Macetero[\s\S]*Total: 32,97/)
await foto(v, 'pedido'); ok('Pedido de varias piezas con su total')

const e = await nuevo()
await e.goto(`${U}/panel`); assert.match(e.url(), /entrar/); ok('Sin sesión no se entra al panel')
const entrar = async (p, c) => { await p.goto(`${U}/entrar`); await p.getByLabel('Usuario').fill(process.env.ADMIN_USER); await p.getByLabel('Contraseña').fill(c); await p.getByRole('button', { name: 'Entrar' }).click() }
await entrar(e, 'mal-mal-mal'); await e.getByText('no son correctos').waitFor(); ok('Una contraseña mala no entra')
await entrar(e, process.env.ADMIN_PASSWORD); await e.waitForURL('**/panel'); await foto(e, 'panel'); ok('Eva entra')
const bien = () => e.locator('.estado.bien').waitFor()
const sello = Date.now().toString(36), nombre = `Llavero ${sello}`
await e.getByRole('button', { name: 'Añadir un producto' }).click()
await e.getByLabel('Nombre', { exact: true }).fill(nombre); await e.getByLabel(/^Precio/).fill('doce'); await e.getByRole('button', { name: 'Guardar' }).click(); await e.getByText('se escribe así').waitFor()
await e.getByLabel(/^Precio/).fill('4,5'); await e.getByLabel('Descripción').fill('Con <b>letras</b> grandes.')
await e.locator('#fotos').setInputFiles(['public/fotos/spinner.webp', 'public/fotos/astronauta.webp']); await e.locator('.e-fotos li').nth(1).waitFor()
await e.getByRole('button', { name: 'Poner la primera' }).click(); await foto(e, 'editor')
await e.getByRole('button', { name: 'Guardar' }).click(); await bien()
await v.goto(`${U}/tienda`); await v.getByText(nombre).click(); await v.waitForURL('**/producto/llavero*')
await v.getByText('4,50').first().waitFor(); await v.getByText('Con <b>letras</b> grandes.').waitFor(); assert.equal(await v.locator('.minis button').count(), 2)
assert.ok(await v.locator('.galeria .foto img').evaluate(async (i) => { await i.decode(); return i.naturalWidth > 100 }))
ok('Producto nuevo con dos fotos, publicado al momento')
await e.locator('.l-abrir', { hasText: nombre }).click(); await e.getByLabel('Cartelito sobre la foto').selectOption('Nuevo'); await e.getByLabel('Gamers').check(); await e.getByRole('button', { name: 'Guardar' }).click(); await bien()
const ficha = v.url()
await v.goto(`${U}/regalos/gamers`); await v.locator('.tarjeta', { hasText: nombre }).locator('em', { hasText: 'Nuevo' }).waitFor(); ok('Cartelito y «¿para quién es?»')
const abrir = async () => { await e.locator('.l-abrir', { hasText: nombre }).click() }
await abrir(); await e.getByLabel(/A otro enlace/).check(); await e.getByLabel('Enlace', { exact: true }).fill('javascript:alert(1)'); await e.locator('.editor').evaluate((f) => { f.noValidate = true })
await e.getByRole('button', { name: 'Guardar' }).click(); await e.locator('[role=alert]', { hasText: 'https://' }).waitFor(); ok('No deja poner un enlace peligroso')
await e.getByLabel('Enlace', { exact: true }).fill('https://www.etsy.com/es/listing/1'); await e.getByRole('button', { name: 'Guardar' }).click(); await bien()
await v.goto(ficha); assert.equal(await v.getByRole('link', { name: 'Comprar' }).first().getAttribute('href'), 'https://www.etsy.com/es/listing/1'); ok('El botón lleva al enlace que pone Eva')
await abrir(); await e.getByLabel(/^Agotado/).check(); await e.getByRole('button', { name: 'Guardar' }).click(); await bien(); await v.goto(ficha); await v.getByText('Ahora mismo está agotado').waitFor(); ok('Agotado')
await abrir(); await e.getByLabel('Se ve en la web').uncheck(); await e.getByRole('button', { name: 'Guardar' }).click(); await bien(); assert.equal((await v.goto(ficha)).status(), 404); ok('Oculto: la página deja de existir')
await e.getByRole('button', { name: `Bajar ${nombre}` }).click(); await e.locator('.lista li').nth(1).filter({ hasText: nombre }).waitFor(); ok('Cambiar el orden')
await abrir(); await e.getByRole('button', { name: 'Borrar este producto' }).click(); await e.getByRole('button', { name: 'Borrar para siempre' }).click(); await bien(); await e.locator('.l-abrir', { hasText: nombre }).waitFor({ state: 'detached' }); ok('Borrar')
const parte = (t) => e.getByRole('navigation').getByRole('button', { name: t }).click()
await parte('Categorías'); await e.locator('.cat').last().getByLabel('Nombre').fill(`Navidad ${sello}`); await e.getByRole('button', { name: 'Añadir', exact: true }).click(); await bien(); await foto(e, 'categorias')
await e.getByRole('button', { name: 'Borrar, está vacía' }).first().click(); await e.locator('.cats li').nth(6).waitFor({ state: 'detached' }); ok('Categorías')
await parte('Datos'); await foto(e, 'datos')
await e.getByLabel(/^WhatsApp/).fill('600 11 22 33'); await e.getByLabel(/^Aviso/).fill('Cerrado del 1 al 6 de enero'); await e.getByRole('button', { name: 'Guardar' }).click(); await bien()
await v.goto(`${U}/producto/spinner-de-tres-aspas`); await v.getByText('Cerrado del 1 al 6').waitFor(); assert.match(await wa.getAttribute('href'), /wa\.me\/34600112233/)
await e.getByLabel(/^WhatsApp/).fill('647893973'); await e.getByLabel(/^Aviso/).fill(''); await e.getByRole('button', { name: 'Guardar' }).click(); await e.waitForTimeout(1500); ok('WhatsApp y aviso cambian en toda la web')
await v.goto(U); assert.equal(await v.getByText('Lo que nos escriben').count(), 0); assert.ok(await v.locator('.emojis span').count() > 20)
await e.getByRole('button', { name: 'Añadir una opinión' }).click(); await e.getByLabel('Lo que dijo').fill('Prueba de opinión'); await e.locator('.e-resena').getByLabel('Nombre').fill('Ana')
await e.getByLabel('Título', { exact: true }).fill('Día de la Madre'); await e.getByLabel('Quitar después del').fill('2020-01-01'); await e.getByLabel(/^Emojis/).fill('🎃👻')
await e.getByRole('button', { name: 'Guardar' }).click(); await e.waitForTimeout(2500)
await v.goto(U); await v.getByText('Prueba de opinión').waitFor(); assert.equal(await v.getByText('Día de la Madre').count(), 0); assert.match(await v.locator('.portada .emojis').innerText(), /🎃/); ok('Opiniones, campaña con fecha y emojis desde el panel')
await e.getByLabel(/^Emojis/).fill('<b>hola</b>'); await e.getByRole('button', { name: 'Guardar' }).click(); await e.locator('[role=alert]', { hasText: 'solo emojis' }).waitFor()
await e.getByLabel(/^Emojis/).fill('⭐💜💛💗🌸✨🎁🧸🎮🪴🚀'); await e.getByLabel('Título', { exact: true }).fill('San Valentín se acerca'); await e.getByLabel('Quitar después del').fill('2027-02-14'); await e.locator('.e-resena').getByRole('button', { name: 'Quitar' }).click(); await e.getByRole('button', { name: 'Guardar' }).click(); await e.waitForTimeout(2500)
await v.goto(U); await v.getByRole('button', { name: 'Parar las animaciones' }).click(); assert.equal(await v.locator('.portada .emojis').isVisible(), false); await v.reload(); await v.getByRole('button', { name: 'Volver a mover' }).click(); ok('Las animaciones se pueden parar')
await parte('Contraseña'); await e.getByLabel('La de ahora').fill('no-es-esta-clave'); await e.getByLabel(/^La nueva/).fill('otra-clave-larga'); await e.getByRole('button', { name: 'Cambiar la contraseña' }).click(); await e.getByText('no es esa').waitFor(); ok('Para cambiar la contraseña hay que saber la de ahora')
await e.getByRole('button', { name: 'Salir' }).click(); await e.waitForURL('**/entrar'); await e.goto(`${U}/panel`); assert.match(e.url(), /entrar/); ok('Salir cierra la sesión')
for (const [a, b] of [['/tienda.html', '/tienda'], ['/aviso-legal.html', '/aviso-legal'], ['/cookies.html', '/privacidad'], ['/index.html', '/'], ['/admin', '/entrar']]) { await v.goto(U + a); assert.equal(new URL(v.url()).pathname, b) }
ok('Las direcciones antiguas redirigen')
assert.deepEqual(fallos, []); ok('Sin errores en el navegador')
await nav.close()
