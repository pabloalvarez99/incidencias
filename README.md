# Incidencias

Reporte de incidencias para pymes con una o varias sucursales. Un trabajador reporta un problema desde el celular en menos de un minuto. Los encargados ven un panel con plazos, vencidos y cambio de estado.

Estado del proyecto: Fase 1, esqueleto desplegable. El plan completo y las decisiones están en `PLAN.md`.

## Stack

Rust con Axum 0.8 en una función de Vercel, Postgres en Hetzner Cloud, frontend en HTML, CSS y JavaScript sin dependencias.

## Comandos

```sh
cargo check
cargo clippy -- -D warnings
cargo test
vercel deploy --prod
```

El resto de los comandos (migraciones, pruebas de humo, limpieza) llegan en la Fase 2.
