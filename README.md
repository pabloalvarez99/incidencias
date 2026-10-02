# Incidencias

Incidencias es el sistema de reportes internos de MCH+ Mining Xperience (casa matriz en Guadalajara, sucursales en Chihuahua y Hermosillo). Un trabajador de cualquier sucursal reporta un problema desde el celular en menos de un minuto, y los encargados lo ven en un panel con plazo, responsable y estado.

La primera parte de este documento es para quien usa el sistema. La segunda es para quien lo instala y lo mantiene.

## Para el dueño del negocio

La dirección del sistema es https://mch-incidencias.vercel.app. Vercel puede agregarle un sufijo al nombre si ya estaba tomado. La dirección exacta se confirma en el primer deploy y quien instala te la entrega.

### Reportar un problema

Abre https://mch-incidencias.vercel.app/reportar en el celular. El formulario tiene seis pasos.

1. Elige la categoría del problema. Cada categoría tiene un responsable fijo. Por ejemplo, Maquinaria y equipos la atiende el Jefe de Taller.
2. Elige qué tan urgente es. Urgente vence en 4 horas, Alta en 48 horas, Media en 5 días y Baja no tiene plazo.
3. Elige tu sucursal.
4. Cuenta qué pasó y dónde, con al menos 10 caracteres.
5. Agrega una foto si ayuda a entender el problema. Es opcional.
6. Escribe tu nombre si quieres que te contacten. Es opcional, y el teléfono lo recuerda para la próxima vez.

Toca **Enviar reporte**. La pantalla siguiente muestra tu folio, por ejemplo `INC-0042`, y quién lo va a ver. Guarda el folio o toma una captura. Con él, el encargado ubica tu reporte en el panel.

### Entrar al panel

Abre https://mch-incidencias.vercel.app/panel y escribe la clave del panel. La clave la entrega quien instaló el sistema. No la pegues en el grupo de los trabajadores. El navegador la recuerda en ese dispositivo y no la vuelve a pedir.

El panel separa los reportes en Abierto, En proceso y Resuelto, y muestra cuántos hay en cada estado. Los vencidos van primero, luego los más urgentes y luego los más antiguos. Puedes filtrar por sucursal y por categoría, ver la foto y cambiar el estado de cada reporte. Un reporte resuelto nunca aparece como vencido.

### Compartir el enlace

Pega https://mch-incidencias.vercel.app/reportar en el grupo de WhatsApp de cada sucursal y fíjalo como mensaje destacado. Imprime también un código QR con esa misma dirección y pégalo en la pared del taller, de la bodega y de la oficina. Cualquier generador gratuito de códigos QR sirve. Pega la dirección, descarga la imagen e imprímela en tamaño carta.

## Para quien opera el sistema

### Arquitectura

```
        Trabajador o encargado, desde el celular o la computadora
                           |  https
                           v
+-----------------------------------------------------+
|  Web, Next.js 16                      carpeta web/  |
|  proyecto de Vercel mch-incidencias                 |
|  https://mch-incidencias.vercel.app                 |
|  reenvía /api/* con rewrites hacia API_URL          |
+-----------------------------------------------------+
                           |  https
                           v
+-----------------------------------------------------+
|  API, Rust y Axum                     api/axum.rs   |
|  proyecto de Vercel incidencias, una función en iad1|
|  https://incidencias-sepia.vercel.app               |
+-----------------------------------------------------+
                           |  DATABASE_URL, TLS obligatorio
                           v
+-----------------------------------------------------+
|  Postgres                             puerto 5432   |
|  Hetzner Cloud, servidor cpx11, región ash          |
|  creado con scripts/db-hetzner.sh                   |
+-----------------------------------------------------+
```

El navegador solo habla con la web. Next reenvía `/api/*` a la API con el `rewrites` de `web/next.config.ts`, así que no hay CORS ni claves en el cliente. La API es una sola función de Vercel que corre en `iad1`. Postgres corre en un servidor de Hetzner Cloud en `ash`. Las dos regiones están en el norte de Virginia.

Mientras no exista el servidor de Hetzner, el desarrollo local usa un Postgres en Docker, el contenedor `incidencias-pg` en el puerto 5433, y la API local en `127.0.0.1:3001` con `scripts/dev.sh`. Los pasos están en "Desarrollo local".

### Endpoints

| Método | Ruta | Clave | Respuesta |
|---|---|---|---|
| GET | `/api/health` | no | `{ok, version, db}` |
| GET | `/api/config` | no | el catálogo completo |
| POST | `/api/tickets` | no | `201 {id, folio, responsable}` |
| GET | `/api/tickets?estado=&categoria=&sucursal=` | sí | `{tickets, conteos, ahora}`, ya ordenado por el servidor |
| PATCH | `/api/tickets/{id}` | sí | el ticket con su `estado` nuevo |
| GET | `/api/tickets/{id}/foto` | no | los bytes con su `Content-Type` real |

La clave viaja como `Authorization: Bearer <clave>`. Los errores siempre son `{error, code}`, con el mensaje en español y el código en SNAKE_CASE. La foto se sirve sin clave porque el UUID del ticket no se puede adivinar.

### Variables de entorno

| Variable | Proyecto | Qué es |
|---|---|---|
| `DATABASE_URL` | API, raíz | URL de Postgres. En producción apunta a Hetzner y lleva `sslmode=require`. En local apunta al contenedor de Docker. |
| `PANEL_KEY` | API, raíz | Clave del panel, mínimo 16 caracteres. Genérala con `openssl rand -base64 24`. Sin ella la API cierra el panel y responde `PANEL_SIN_CLAVE`. |
| `API_URL` | Web, `web/` | URL de la API a la que Next reenvía `/api/*`. En desarrollo es `http://127.0.0.1:3001`. En Vercel es `https://incidencias-sepia.vercel.app`. |

Ninguna va a git. Los dos `.gitignore` excluyen `.env.local`. En la raíz, `scripts/db-hetzner.sh` escribe `DATABASE_URL` y tú agregas `PANEL_KEY` a mano, como muestra `.env.example`. También puedes bajar las variables de cada proyecto con `vercel env pull .env.local`, desde la raíz para la API y desde `web/` para la web. Next lee `API_URL` al compilar. Si la cambias en Vercel, vuelve a desplegar la web.

### Comandos

| Comando | Carpeta | Qué hace |
|---|---|---|
| `scripts/dev.sh` | raíz | Levanta la API en `127.0.0.1:3001` con las variables de `.env.local`. |
| `scripts/migrate.sh` | raíz | Aplica `migrations/*.sql` a la base de `DATABASE_URL`. Necesita `sqlx-cli`. |
| `BASE_URL=<url> scripts/smoke.sh` | raíz | Prueba de humo contra esa URL. Necesita `jq` y `PANEL_KEY`. |
| `scripts/limpiar-pruebas.sh` | raíz | Borra los tickets con reportante `PRUEBA-E2E`. Necesita `psql`. |
| `scripts/db-hetzner.sh` | raíz | Crea el servidor Postgres en Hetzner o reutiliza el existente. Necesita `hcloud`. |
| `cargo test` | raíz | Pruebas de la API. Corren sin base de datos. |
| `cargo clippy -- -D warnings` | raíz | Lint de la API. Falla con cualquier advertencia. |
| `vercel deploy --prod` | raíz | Despliega la API al proyecto `incidencias`. |
| `npm run dev` | `web/` | Web en http://localhost:3000 con reenvío de `/api/*` a `API_URL`. |
| `npm run build` | `web/` | Compila la web. |
| `npm run lint` | `web/` | Corre ESLint. |
| `vercel deploy --prod` | `web/` | Despliega la web al proyecto `mch-incidencias`. |

### Desarrollo local

1. Si no tienes el contenedor de Postgres, créalo con el comando de abajo. Si ya existe, corre `docker start incidencias-pg`.

   ```sh
   docker run -d --name incidencias-pg -p 5433:5432 -e POSTGRES_USER=incidencias \
     -e POSTGRES_PASSWORD=incidencias -e POSTGRES_DB=incidencias postgres:16
   ```

2. Copia `.env.example` a `.env.local`. Pon `DATABASE_URL=postgres://incidencias:incidencias@127.0.0.1:5433/incidencias` y una `PANEL_KEY` de 16 caracteres o más.
3. Corre `scripts/migrate.sh`. Después corre `scripts/dev.sh`.
4. En otra terminal, entra a `web/` y crea `.env.local` con `API_URL=http://127.0.0.1:3001`. Corre `npm install` y luego `npm run dev`.
5. Abre http://localhost:3000.

### Editar el catálogo

`shared/catalogo.json` es la única fuente de verdad. Define el negocio, las sucursales, las categorías con su responsable, las prioridades con su `sla_minutos` y las etiquetas de los estados. La API lo incluye al compilar con `include_str!`. Cada cambio requiere volver a desplegar la API.

La API valida el catálogo al arrancar y no inicia si falla alguna de estas reglas.

- Los ids son únicos y ninguna lista queda vacía.
- Existen los estados `abierto`, `en_proceso` y `resuelto`. Sus ids están fijos en el código. Del estado solo puedes cambiar la etiqueta.
- El orden de las prioridades define el orden del panel. `sla_minutos` en `null` significa sin plazo.

Para cambiarlo:

1. Edita `shared/catalogo.json`.
2. Copia el mismo contenido en `web/src/components/landing/respaldo.ts`. La landing lo usa cuando la API no responde y debe quedar igual.
3. Corre `cargo test` en la raíz. Las pruebas cargan el catálogo y fallan si está mal formado.
4. Despliega la API y después la web.

### Crear la base en Hetzner y migrar

Necesitas un token de API de Hetzner Cloud con permiso de lectura y escritura, `hcloud` instalado y una llave pública en `~/.ssh/id_ed25519.pub`. La raíz del repo debe estar enlazada al proyecto `incidencias` de Vercel, porque el script sube `DATABASE_URL` con `vercel env add`.

1. Crea el contexto con `hcloud context create incidencias` y pega el token cuando lo pida.
2. Corre `scripts/db-hetzner.sh`. El script sube la llave SSH y crea el firewall `incidencias-db` con TCP 22 y 5432 abiertos. Genera una contraseña de 40 caracteres y crea el servidor `incidencias-db`, un cpx11 con Debian 12 en `ash` y backups activados. Al final escribe `DATABASE_URL` en `.env.local` y la sube a Vercel para production, preview y development.
3. Espera de 1 a 3 minutos a que Postgres acepte conexiones.
4. Corre `scripts/migrate.sh`. Aplica `migrations/0001_init.sql`, que crea la tabla `tickets`.

El script es idempotente. Si el servidor ya existe no toca nada. Si el servidor existe pero `.env.local` no tiene `DATABASE_URL`, te pide bajarla con `vercel env pull .env.local`. Puedes cambiar nombre, región, tipo, imagen y llave con las variables `NOMBRE`, `UBICACION`, `TIPO`, `IMAGEN` y `LLAVE_PUB`.

El puerto 5432 queda abierto a internet porque las funciones de Vercel en plan Hobby no tienen IP fija de salida. La defensa es TLS obligatorio, autenticación scram y la contraseña larga. Las migraciones corren siempre desde tu máquina. La función en producción nunca migra.

### Desplegar la API y la web

Las dos carpetas ya están enlazadas a su proyecto de Vercel. En un clon nuevo, corre `vercel link` en la raíz y en `web/`.

El equipo de Vercel protege los deployments con Vercel Authentication por defecto. Desactívala en los dos proyectos, en **Settings** y luego **Deployment Protection**. Si queda activa, los trabajadores ven una pantalla de inicio de sesión de Vercel y el reenvío de la web a la API falla.

Para la API, desde la raíz, corre `cargo test` y `cargo clippy -- -D warnings`. Si pasan, corre `vercel deploy --prod`. La primera vez, define la clave del panel con `vercel env add PANEL_KEY production` y repite para `preview`. `DATABASE_URL` la sube `scripts/db-hetzner.sh`. El build de Rust tarda varios minutos por el `lto = "fat"` de `Cargo.toml`. Si se acerca al límite de 45 minutos, bájalo a `lto = "thin"`.

Para la web, desde `web/`, define `API_URL` con `vercel env add API_URL production` y pega `https://incidencias-sepia.vercel.app` cuando pida el valor. Después corre `npm run build` y `vercel deploy --prod`. Anota la URL que Vercel asigne al proyecto `mch-incidencias`. Si trae sufijo, corrige las direcciones de la primera parte de este documento.

### Correr la prueba de humo y limpiar

```sh
BASE_URL=http://127.0.0.1:3001 scripts/smoke.sh
BASE_URL=https://incidencias-sepia.vercel.app scripts/smoke.sh
scripts/limpiar-pruebas.sh
```

`smoke.sh` recorre health, config, autenticación, creación con y sin foto, listado, cambio de estado, foto y 404. Toma `PANEL_KEY` de `.env.local`, que debe ser la misma clave que tiene el entorno al que apuntas. Si todo pasa imprime `Todo verde.` y sale con 0. Con `BASE_URL` igual a la dirección de la web también pruebas el reenvío de Next.

La prueba crea dos tickets con reportante `PRUEBA-E2E`. `limpiar-pruebas.sh` los borra de la base de `DATABASE_URL`. Revisa a qué base apunta `.env.local` antes de correrlo.

### Límites de los planes

- Vercel Hobby. Una región por proyecto. El build dura como máximo 45 minutos en una máquina de 2 vCPU y 8 GB. 100 GB de transferencia al mes.
- Hetzner. El cpx11 cuesta alrededor de 5 euros al mes, más 20 % por los backups. Es el único costo fijo del sistema.
- Foto. Se guarda en Postgres como `bytea`, con tope de 500 KB por ticket y 1 MiB por petición. Alcanza para v1. Con miles de fotos conviene moverlas a Vercel Blob.
- Conexiones. Cada instancia de la función abre como máximo 2 conexiones a Postgres y las cierra tras 60 segundos sin uso.

### Roadmap v2

Fuera de alcance en v1:

- Usuarios y roles.
- Notificaciones por correo o WhatsApp.
- Historial de cambios por ticket.
- Comentarios en el ticket.
- Fotos en Vercel Blob en lugar de Postgres.
- Exportar a Excel.
- Límite de peticiones.
- Multiempresa.
- Página de recursos humanos de MCH.

## Estructura del repo

```
incidencias/
  Cargo.toml                 dependencias y perfil de release de la API
  vercel.json                región iad1 y rewrite de /api/* a la función
  rust-toolchain.toml        fija Rust stable para el build de Vercel
  .env.example               nombres de las variables de la API, sin valores
  PLAN.md                    decisiones, riesgos y bitácora del proyecto
  api/axum.rs                entrada de la función de Vercel
  examples/local.rs          la misma API en 127.0.0.1:3001, sin Vercel
  src/                       app, rutas, modelos, db, sla, catalogo, error
  migrations/0001_init.sql   tabla tickets
  shared/catalogo.json       catálogo, única fuente de verdad
  scripts/                   dev, migrate, smoke, limpiar-pruebas, db-hetzner
  public/                    portada estática del proyecto de la API
  web/                       Next.js 16, proyecto mch-incidencias
    next.config.ts           rewrite de /api/* hacia API_URL
    src/app/                 páginas, iconos y manifest
    src/components/          hero 3D, landing (respaldo.ts), reportar, Logo, ui
    src/lib/                 api.ts (cliente tipado) y almacen.ts (localStorage)
```
