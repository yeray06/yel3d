// Crea o actualiza las tablas y el usuario administrador. Se ejecuta solo en cada despliegue.
import { ponerAlDia } from '../bd/esquema.mjs'
import { conectar, urlBase } from '../lib/conexion.mjs'
import { cifrarClave } from '../lib/clave.mjs'

const url = urlBase()
if (!url) {
  // Sin base, la web saldría con el catálogo de partida y no con el de Eva: mejor que se quede la versión anterior.
  if (process.env.NETLIFY) throw new Error('Netlify no ha dado la dirección de la base de datos (NETLIFY_DB_URL).')
  console.log('Sin base de datos durante la construcción: las tablas se crearán en la primera visita.')
  process.exit(0)
}

const sql = conectar(url, { max: 1 })
try {
  await ponerAlDia(sql)
  await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(7202614)`

    const usuario = (process.env.ADMIN_USER || '').trim().toLowerCase()
    const clave = process.env.ADMIN_PASSWORD || ''
    const [admin] = await tx`select id from yel3d.usuarios where rol = 'admin' limit 1`
    const cambiar = process.env.ADMIN_RESET === '1'
    if (admin && !cambiar) return
    if (!usuario || clave.length < 10) {
      if (admin) throw new Error('ADMIN_RESET=1 necesita ADMIN_USER y ADMIN_PASSWORD (mínimo 10 caracteres).')
      console.log('Todavía no hay administrador: se crea desde /instalar.')
      return
    }
    const hash = await cifrarClave(clave)
    if (admin) {
      await tx`update yel3d.usuarios set usuario = ${usuario}, clave = ${hash} where id = ${admin.id}`
      await tx`delete from yel3d.sesiones where usuario_id = ${admin.id}`
      console.log('Clave de administrador cambiada. Quita ADMIN_RESET.')
    } else {
      await tx`insert into yel3d.usuarios (usuario, clave, rol) values (${usuario}, ${hash}, 'admin')`
      console.log('Administrador creado.')
    }
  })
  console.log('Base de datos lista.')
} finally {
  await sql.end()
}
