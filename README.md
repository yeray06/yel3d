# YEL3D

Tienda de impresión 3D de Eva: https://yel3d.es. Next.js y Postgres, en Netlify.

- La tienda se cambia desde `/panel` (se entra por `/entrar`). No hace falta tocar código.
- Al publicar, `scripts/preparar-bd.mjs` crea las tablas (`bd/esquema.mjs`) y, solo la primera vez, el catálogo de partida (`bd/semilla.mjs`).
- El primer acceso se crea una sola vez con el enlace de `/instalar`.
- Contraseña olvidada: ver `.env.example`.

```
npm install
DATABASE_URL=postgres://… npm run dev
npm run tipos
npm test                      # recorrido completo, con una base de pruebas
node pruebas/seguridad.mjs    # ataques a la copia local
```
