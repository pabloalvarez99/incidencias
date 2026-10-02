# Plan de Incidencias

Incidencias es un reporte de incidencias para una pyme con varias sucursales. Un trabajador reporta un problema desde el celular en menos de un minuto. Los encargados ven un panel con plazos, vencidos y estados. El sistema asigna un responsable por categoría y entrega un folio legible como `INC-0042`. Este documento fija las decisiones, el orden de trabajo y los riesgos, y se actualiza en cada fase.

Inicio: 2026-10-02. Cliente de referencia: MCH Mining Solution (marca MCH+ Mining Xperience), proveedor de perforación a diamante con operaciones en Chihuahua, Hermosillo y Guadalajara.

## Cambios respecto al prompt original

Pablo pidió estos cambios durante la Fase 0. Mandan sobre el prompt.

1. La base de datos corre en un servidor de Hetzner Cloud creado con `hcloud`, no en Neon. Vercel sigue sirviendo `public/` y la función Rust.
2. El repositorio se crea en GitHub con `gh` y se conecta al proyecto de Vercel con `vercel git connect`.
3. No hay pausa en el checkpoint 0 ni en los siguientes. Las decisiones quedan aquí y el trabajo sigue. Cada checkpoint reporta evidencia igual.
4. `referencia-ui.html` no existe en esta máquina. Campos y flujos salen de la sección 3 del prompt.
5. `/pstack` no existe como skill en esta máquina. `/poteto-mode` sí, y es el que se siguió.
6. Sin pooler no hay dos URLs de base de datos. Queda solo `DATABASE_URL`.
7. `cargo add` resolvió `sqlx` 0.9.0, no 0.8. Se respeta lo que resolvió Cargo.
8. El frontend ya no es HTML, CSS y JS sueltos en `public/`. Es una app Next.js 16 con React Three Fiber en `web/`, desplegada como un segundo proyecto de Vercel (`mch-incidencias`). Pablo pidió que el sitio parezca el sitio oficial de MCH, profesional y hermoso, con Next.js y Three.js, para impresionar al dueño de la empresa.
9. La identidad ya no es neutra. Usa la marca MCH que documentó la investigación: naranja `#FE7500` como único acento, grises pizarra `#515559` y `#8B9094`, y la corona de broca de 8 segmentos del logo como objeto 3D del héroe. Fuentes Sora (títulos) e Inter (texto) servidas por `next/font`. El idioma es español de México con tuteo.
10. El navegador habla con `/api/*` en el mismo origen del sitio y Next reenvía a la API en Rust con `rewrites` en `next.config.ts` leyendo `API_URL`. No hay CORS ni claves en el cliente.
11. El equipo `dss` de Vercel protege todos los deployments con Vercel Authentication por defecto. Se desactivó en el proyecto `incidencias` (API) con la API de Vercel y se desactiva igual en `mch-incidencias`, porque los trabajadores y el proxy del frontend no pueden autenticarse.
12. Para desarrollo local hay un Postgres en Docker (`incidencias-pg`, puerto 5433) y la API corre con `cargo run --example local` en `127.0.0.1:3001`. Vercel sigue siendo producción.
13. `rust-toolchain.toml` fija `stable` porque el builder de Vercel traía rustc 1.92 y `sqlx` 0.9 exige 1.94.

## Decisiones

### Regiones

La función de Vercel corre en `iad1` (Washington D.C.). El servidor de Hetzner corre en `ash` (Ashburn, Virginia). Ambas están en el norte de Virginia. Hetzner no tiene centro de datos en Sudamérica, así que `gru1` deja de tener sentido. La ubicación `ash` se confirma con `hcloud location list` en la Fase 2.

### Tipografía

Fraunces para títulos y para el folio grande de la pantalla de éxito. Inter para todo el texto. Fraunces es una serif variable con eje óptico, así que un solo archivo cubre desde un título de 24 px hasta un folio de 56 px sin perder peso, e Inter es la sans con mejor legibilidad en pantallas chicas. Los folios dentro de las tarjetas del panel usan la pila monoespaciada del sistema (`ui-monospace, "SF Mono", Menlo, Consolas, monospace`), que no cuenta como fuente externa. Ambas fuentes cargan con `display=swap`.

### Paleta

Los tokens viven en `:root` de `public/styles.css`. El tema oscuro entra por `prefers-color-scheme`. Los contrastes de la tabla están calculados a mano con la fórmula WCAG 2. En la Fase 3 un script en el scratchpad los recalcula y su salida va en el checkpoint 3.

| Token | Claro | Oscuro | Uso y contraste sobre `--fondo` |
|---|---|---|---|
| `--fondo` | `#F6F2EA` | `#15130F` | fondo de página |
| `--superficie` | `#FFFCF7` | `#1E1B16` | tarjetas e inputs |
| `--borde` | `#E3DCCF` | `#332E27` | bordes de 1 px |
| `--texto` | `#1B1813` | `#F1ECE3` | texto principal |
| `--texto-suave` | `#65605A` | `#A59D91` | metadatos (5.5:1 y 7.0:1) |
| `--acento` | `#0E6B63` | `#4CC2B4` | botón primario y chip activo (5.7:1 y 8.7:1) |
| `--acento-suave` | `#E3F1EE` | `#1C302D` | fondo del chip seleccionado |
| `--p-urgente` | `#B3261E` | `#F08C84` | pill y borde (5.8:1 y 7.8:1) |
| `--p-alta` | `#A84B08` | `#F2A65A` | pill y borde (5.1:1 y 9.2:1) |
| `--p-media` | `#7A5E00` | `#E0B64B` | pill y borde (5.4:1 y 9.8:1) |
| `--p-baja` | `#5E5A54` | `#A59D91` | pill y borde (6.1:1 y 7.0:1) |

El badge "Vencido" usa `--p-urgente` como fondo sólido. En claro lleva texto blanco (6.5:1) y en oscuro lleva texto `--fondo` (7.8:1). Los colores de prioridad aparecen solo en pills y en el borde izquierdo de 3 px de cada tarjeta.

### Nombre del negocio por defecto

`shared/catalogo.json` arranca con `negocio.nombre = "MCH Mining Solution"` y `negocio.lema = "Reporta un problema en menos de un minuto"`. Las sucursales son Chihuahua, Hermosillo y Guadalajara. Los responsables por categoría son cargos y no personas, para que el catálogo sirva sin editar nombres.

### Idioma

El prompt pide español de Chile y el cliente es mexicano. La UI usa tuteo neutro sin regionalismos, que lee igual en los dos países. Las palabras clave (folio, sucursal, encargado, reporte) significan lo mismo en ambos.

### Estados y prioridades

Los estados son un enum cerrado en Rust (`abierto`, `en_proceso`, `resuelto`) porque la lógica del producto depende de ellos. El catálogo solo aporta etiquetas y orden, y el arranque falla si falta alguno de los tres ids. Las prioridades sí son datos. Su posición en el catálogo define el ranking del panel y `sla_minutos` define el plazo. Un ticket resuelto nunca se marca vencido.

### Conteos del panel

`conteos` se calcula con el filtro de categoría y sucursal vigente e ignora el filtro de estado. Así las pestañas muestran números coherentes al cambiar entre ellas.

### Foto

El cliente redimensiona a 1280 px de lado mayor y comprime a JPEG 0.8 antes de enviar. El servidor decodifica el base64, rechaza más de 500 KB y detecta el tipo por los primeros bytes (JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF....WEBP`). El `foto_mime` que se guarda es el detectado, nunca el que declara el cliente. El límite de cuerpo de Axum queda en 1 MiB para cortar subidas grandes antes de decodificar.

## Estructura del repo

```
incidencias/
├── Cargo.toml
├── vercel.json
├── .vercelignore
├── .gitignore
├── .env.example                 # DATABASE_URL, PANEL_KEY (sin valores)
├── README.md
├── PLAN.md
├── api/
│   └── axum.rs                  # entrypoint Vercel
├── src/
│   ├── lib.rs                   # mod app, db, error, modelos, catalogo, rutas, sla
│   ├── app.rs                   # Router + AppState (pool perezoso, catálogo, panel_key)
│   ├── rutas.rs                 # handlers HTTP
│   ├── modelos.rs               # Ticket, NuevoTicket, TicketPanel, Estado, validación
│   ├── db.rs                    # pool + queries sqlx (único lugar con SQL)
│   ├── sla.rs                   # vencimiento, orden del panel, formato de folio
│   ├── catalogo.rs              # include_str!(shared/catalogo.json) + validación al iniciar
│   └── error.rs                 # AppError → JSON {error, code}
├── migrations/
│   └── 0001_init.sql
├── shared/
│   └── catalogo.json
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
└── scripts/
    ├── dev.sh                   # vercel dev
    ├── migrate.sh               # sqlx migrate run con DATABASE_URL de .env.local
    ├── smoke.sh                 # curl contra $BASE_URL
    ├── limpiar-pruebas.sh       # borra tickets con reportante 'PRUEBA-E2E'
    ├── db-hetzner.sh            # crea o reutiliza el servidor Postgres en Hetzner
    └── cloud-init-postgres.yaml # plantilla de aprovisionamiento del servidor
```

Los dos últimos scripts no estaban en el prompt. Existen porque la base de datos ya no la aprovisiona Vercel.

## Modelo de datos

`migrations/0001_init.sql` crea la tabla `tickets` tal como la define la sección 6 del prompt, con `folio_num BIGSERIAL UNIQUE`, `foto BYTEA`, `foto_mime TEXT` y el índice `(estado, creado_en DESC)`.

Tipos en Rust, de afuera hacia adentro:

- `Catalogo` en `catalogo.rs` es el registro del dominio. Carga `shared/catalogo.json` con `include_str!` y valida al arrancar que los ids sean únicos, que las listas no estén vacías y que existan los tres estados.
- `Estado` en `modelos.rs` es el enum cerrado con `as_str` y `parse`.
- `NuevoTicket` en `modelos.rs` es el único camino de entrada. `NuevoTicket::validar(raw, &catalogo)` recibe el JSON crudo y devuelve un valor ya limpio o un `AppError`. De ahí hacia adentro nadie vuelve a validar.
- `Ticket` es la fila completa. `TicketPanel` es la vista para el panel, sin bytes de foto, con `tiene_foto`, `folio`, `vence_en`, `vencido` y `responsable`.
- `sla.rs` tiene funciones puras. `vencimiento(creado_en, sla_minutos)`, `esta_vencido(ahora, vence_en, estado)`, `ordenar(tickets, ahora, &catalogo)` y `folio(num)`. Todas se prueban sin base de datos.

## Endpoints

| Método | Ruta | Auth | Qué hace |
|---|---|---|---|
| GET | `/api/health` | no | `{ok, version, db}` con `SELECT 1` |
| GET | `/api/config` | no | el catálogo |
| POST | `/api/tickets` | no | crea el ticket y devuelve `201 {id, folio, responsable}` |
| GET | `/api/tickets?estado=&categoria=&sucursal=` | panel | lista ordenada por el servidor más `conteos` |
| PATCH | `/api/tickets/{id}` | panel | cambia `estado` |
| GET | `/api/tickets/{id}/foto` | no | bytes con `Content-Type` real y `Cache-Control: private, max-age=3600` |

Los errores siempre son `{ "error": "<mensaje en español>", "code": "<SNAKE_CASE>" }`. La clave del panel viaja como `Authorization: Bearer <clave>` y se compara en tiempo constante con `subtle::ConstantTimeEq`. La foto queda accesible por su UUID sin clave porque el UUID no se puede adivinar. Eso va documentado en el README.

El pool es `PgPoolOptions::new().max_connections(2)` dentro de un `tokio::sync::OnceCell` en `AppState`. Se crea en la primera petición que lo necesita y se reutiliza mientras viva la instancia.

## Base de datos en Hetzner

`scripts/db-hetzner.sh` es idempotente. Si el servidor `incidencias-db` ya existe, reutiliza la URL guardada en `.env.local`. Si no existe, hace esto en orden:

1. Sube `~/.ssh/id_ed25519.pub` como llave `incidencias` si no está.
2. Crea el firewall `incidencias-db` con TCP 22 y TCP 5432 abiertos a `0.0.0.0/0` y `::/0`.
3. Genera una contraseña de 32 bytes con `openssl rand`, la inyecta en `cloud-init-postgres.yaml` y crea el servidor `cpx11` con imagen Debian en `ash`, con backups activados.
4. Espera la IPv4, arma `DATABASE_URL=postgres://incidencias:<clave>@<ip>:5432/incidencias?sslmode=require` y la escribe en `.env.local`.
5. Sube `DATABASE_URL` a Vercel con `vercel env add` para production, preview y development.

El cloud-init instala `postgresql` desde Debian, que ya trae `ssl = on` con certificado propio, pone `listen_addresses = '*'`, deja en `pg_hba.conf` solo líneas `hostssl` con `scram-sha-256`, crea el rol y la base `incidencias`, y agrega un `pg_dump` nocturno con siete días de retención en `/var/backups/postgresql`.

El puerto 5432 queda abierto a internet porque las funciones de Vercel en plan Hobby no tienen IP fija de salida. La defensa es TLS obligatorio, autenticación scram y una contraseña larga. Esto es el riesgo R3.

Las migraciones corren desde esta máquina con `scripts/migrate.sh`. La función en producción nunca migra.

## Orden de trabajo

### Fase 1. Esqueleto desplegable

1. `Cargo.toml`, `api/axum.rs`, `src/` con `GET /api/health` sin base de datos, `public/index.html` con tipografía y tokens, `vercel.json`, `.vercelignore`, `.gitignore`, `README.md`.
2. `cargo fmt`, `cargo check`, `cargo clippy -- -D warnings`.
3. `git commit`, `gh repo create incidencias --private --source . --push`.
4. `vercel deploy --prod --yes`, luego `vercel git connect`.
5. Checkpoint 1 con la URL de producción, el `curl` de `/api/health` y la portada.

### Fase 2. Base de datos y API

1. `scripts/db-hetzner.sh` cuando exista el token de Hetzner.
2. `scripts/migrate.sh` aplica `0001_init.sql`.
3. `catalogo.rs`, `modelos.rs`, `sla.rs`, `db.rs`, `rutas.rs` completos.
4. `cargo test` verde. `scripts/smoke.sh` verde en local y en producción.
5. Checkpoint 2 con la salida de `smoke.sh` contra producción.

### Fase 3. Frontend de reporte

1. `index.html`, `styles.css`, `app.js` con el flujo completo de reporte y la foto redimensionada en el cliente.
2. Prueba en 375 px y en escritorio, en claro y en oscuro. Script de contraste.
3. Checkpoint 3 con URL, dos capturas y un ticket creado desde el navegador.

### Fase 4. Panel y pulido

1. Clave de panel, filtros con contadores, tarjetas, SLA, cambio de estado, polling, toasts, skeletons, empty states.
2. Revisión de accesibilidad y de peso (< 60 KB).
3. Checkpoint 4 con capturas del panel en los tres estados y uno vencido.

### Fase 5. Cierre

1. README definitivo para el dueño del negocio y para operación.
2. `scripts/limpiar-pruebas.sh`, último deploy, `smoke.sh` final, commit `chore: release v1`.
3. Checkpoint 5 con URL, dónde quedó la clave, resumen y tres pasos siguientes.

## Riesgos y mitigaciones

| Id | Riesgo | Mitigación |
|---|---|---|
| R1 | El build de Rust en Vercel se pasa de tiempo con `lto = "fat"` | Desplegar el esqueleto en la Fase 1. Si tarda más de 15 minutos, bajar a `lto = "thin"` y anotarlo aquí. `sqlx` va sin `macros` ni `migrate` para acortar la compilación. |
| R2 | Vercel no detecta `api/axum.rs` como función sin un bloque `functions` | El primer deploy lo prueba. Si falla, agregar `"functions": {"api/**/*.rs": {"runtime": "vercel-rust@4"}}` con la versión que diga la documentación. |
| R3 | Postgres expuesto en 5432 | TLS obligatorio por `hostssl`, scram-sha-256, contraseña de 32 bytes, backups diarios. En v2, `sslmode=verify-full` con el certificado del servidor o mover la API al mismo servidor. |
| R4 | Muchas instancias de la función agotan las conexiones de Postgres | `max_connections(2)` por instancia, `idle_timeout` de 60 s en el pool y `max_connections = 100` en Postgres. Una pyme no llega a 50 instancias. |
| R5 | No hay token de Hetzner en esta máquina | La Fase 2 arranca con el código y las pruebas unitarias. El servidor se crea en cuanto Pablo corra `hcloud context create incidencias`. |
| R6 | `vercel dev` no corre funciones Rust en local | Si falla, `scripts/dev.sh` levanta el Router de Axum con `axum::serve` detrás de `cargo run` y sirve `public/` con `tower-http`. Se anota aquí si pasa. |
| R7 | El frontend supera 60 KB | Sin librerías. Los iconos son SVG inline de una sola trazada. Se mide con `wc -c public/*` en cada checkpoint. |
| R8 | La API de `vercel_runtime` 2.4 no coincide con el patrón del prompt | `cargo check` lo detecta en la Fase 1. La fuente del crate está en `~/.cargo/registry` para leer la firma real. |
| R9 | Una foto grande tumba la función | Límite de cuerpo de 1 MiB en Axum, límite de 500 KB tras decodificar, redimensión en el cliente. |

## Entorno (salida de la Fase 0)

```
rustc 1.99.0 (b940084d7 2026-09-28)
cargo 1.99.0 (5f94df478 2026-08-27)
clippy 0.1.99 (b940084d7e 2026-09-28)
rustfmt 1.10.0-stable (b940084d7e 2026-09-28)
Vercel CLI 62.1.0, cuenta pabloclaude99-6964, equipo dss11 (hobby)
gh 2.102.0, cuenta pabloalvarez99
hcloud 1.69.0, sin contexto configurado
git version 2.55.0
psql en /usr/bin/psql
sqlx-cli instalándose con cargo install (rustls, postgres)
```

Rust, Vercel CLI y hcloud no estaban instalados al empezar. Rust entró con `rustup default stable`. Vercel CLI y hcloud entraron por `mise use -g`, igual que el resto de los CLIs de esta máquina.

## Pendientes de Pablo

1. Un token de API de Hetzner Cloud con permiso de lectura y escritura. Se configura con `hcloud context create incidencias` y se pega cuando lo pida.

## Bitácora de decisiones

- 2026-10-02. Hetzner reemplaza a Neon por pedido de Pablo. Regiones `iad1` y `ash`.
- 2026-10-02. `sqlx` 0.9.0 porque es lo que resolvió `cargo add`.
- 2026-10-02. Estados como enum cerrado y prioridades como datos del catálogo.
- 2026-10-02. Tuteo neutro en vez de regionalismos chilenos, por el cliente mexicano.
- 2026-10-02. Frontend en Next.js 16 + React Three Fiber en `web/`, proyecto Vercel `mch-incidencias`, marca MCH real. Pablo lo pidió para impresionar al dueño.
- 2026-10-02. API en producción en `https://incidencias-dss11.vercel.app` (alias `incidencias-sepia`). Vercel Authentication desactivada en ambos proyectos con `vercel project protection disable <proyecto> --sso`.
- 2026-10-02. Humo local en verde contra Postgres en Docker (25 comprobaciones). Producción responde `db: error` hasta que exista el servidor de Hetzner; falta el token.
- 2026-10-02. `.vercelignore` excluye `web/` para que los deploys de la API no suban el frontend.
- 2026-10-02. Servidor Postgres `incidencias-db` creado en Hetzner (ash, cpx11, Debian 13, PostgreSQL 17, backups). API en producción con `db: ok` y humo verde. Web en producción en `https://mch-incidencias.vercel.app`. Rama única `main`.
- 2026-10-02. Cuentas de usuario por pedido de Pablo: `POST /api/usuarios`, `POST|GET /api/sesion`, contraseñas con argon2id, sesiones de 30 días, primer usuario es admin. La clave `PANEL_KEY` sigue valiendo como respaldo. Web con `/registro` e inicio de sesión en `/panel`.
