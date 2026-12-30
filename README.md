# Folio

Facturación electrónica, ventas e inventario en la nube, para ferreterías, tiendas, distribuidoras y empresas de servicios.
Next.js 16 + Supabase. La conexión con la DIAN se hace a través de Matías API.

## Lo que ya funciona
- Base de datos multiempresa con seguridad por fila, roles y permisos (`supabase/migrations`).
- Registro en 6 pasos con vista previa, ingreso, recuperación y cambio de contraseña, confirmación por correo.
- Panel protegido (`/app`) que solo abre con sesión.

## Seguridad aplicada
- Toda regla se valida dos veces: en el navegador y otra vez en el servidor.
- Límite de intentos guardado en la base: 5 por correo y 20 por IP cada 15 minutos al ingresar; 5 registros por IP por hora.
- Mensajes genéricos: nunca se revela si un correo o un NIT existe.
- Campo trampa contra robots y Cloudflare Turnstile (se activa con sus llaves).
- La empresa se crea solo después de confirmar el correo; los datos esperan en el servidor, fuera del alcance del navegador.
- Contraseña de 12 caracteres con mayúsculas, minúsculas, número y símbolo; al cambiarla se cierran las otras sesiones.
- Cabeceras: CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy.
- La llave de servicio de Supabase solo existe en el servidor (`server-only`).
- Documentos emitidos, kardex y auditoría no se pueden modificar ni borrar.

## Poner en marcha
1. Crea el proyecto en Supabase (región São Paulo) y aplica las migraciones en orden.
2. En Supabase > Authentication: exige confirmar el correo, longitud mínima 12, activa la protección contra contraseñas filtradas y el CAPTCHA (Turnstile).
3. En Supabase > Authentication > Email templates, usa enlaces con `{{ .TokenHash }}` hacia `/auth/confirmar?token_hash={{ .TokenHash }}&type=signup` (y `type=recovery` para recuperar).
4. Copia `.env.example` a `.env.local` y llena los valores.
5. `npm install` y `npm run dev`.

## Pruebas
- `npx tsx tests/db.test.ts` — 33 pruebas de la base de datos sobre un Postgres local.
- `npx tsx tests/validacion.test.ts` — 13 pruebas de las reglas de los formularios.

La bitácora del proyecto está en `docs/BITACORA.md`.
