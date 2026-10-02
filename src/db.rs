// Pool de Postgres y todas las queries. Es el único archivo con SQL.
// El pool se crea una vez por instancia, en la primera petición que lo necesita.
use std::time::Duration;

use sqlx::postgres::{PgPool, PgPoolOptions};
use uuid::Uuid;

use crate::modelos::{Estado, NuevoTicket, TicketFila};

// sqlx 0.9 solo acepta SQL estático, así que la lista de columnas se comparte con una macro.
macro_rules! columnas {
    () => {
        "id, folio_num, categoria, prioridad, sucursal, descripcion, reportante, estado, \
         (foto IS NOT NULL) AS tiene_foto, creado_en, actualizado_en"
    };
}

const SQL_LISTAR: &str = concat!(
    "SELECT ",
    columnas!(),
    " FROM tickets \
     WHERE ($1::text IS NULL OR estado = $1) \
       AND ($2::text IS NULL OR categoria = $2) \
       AND ($3::text IS NULL OR sucursal = $3) \
     ORDER BY creado_en ASC LIMIT 500"
);

const SQL_CAMBIAR_ESTADO: &str = concat!(
    "UPDATE tickets SET estado = $2, actualizado_en = now() WHERE id = $1 RETURNING ",
    columnas!()
);

pub async fn conectar(url: &str) -> Result<PgPool, sqlx::Error> {
    PgPoolOptions::new()
        .max_connections(2)
        .acquire_timeout(Duration::from_secs(5))
        .idle_timeout(Duration::from_secs(60))
        .connect(url)
        .await
}

pub async fn ping(pool: &PgPool) -> Result<(), sqlx::Error> {
    sqlx::query_scalar::<_, i32>("SELECT 1")
        .fetch_one(pool)
        .await
        .map(|_| ())
}

pub async fn crear_ticket(pool: &PgPool, nuevo: &NuevoTicket) -> Result<(Uuid, i64), sqlx::Error> {
    let (foto, mime) = match &nuevo.foto {
        Some(f) => (Some(f.bytes.as_slice()), Some(f.mime)),
        None => (None, None),
    };
    sqlx::query_as::<_, (Uuid, i64)>(
        "INSERT INTO tickets (categoria, prioridad, sucursal, descripcion, reportante, foto, foto_mime) \
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, folio_num",
    )
    .bind(&nuevo.categoria)
    .bind(&nuevo.prioridad)
    .bind(&nuevo.sucursal)
    .bind(&nuevo.descripcion)
    .bind(&nuevo.reportante)
    .bind(foto)
    .bind(mime)
    .fetch_one(pool)
    .await
}

pub struct Filtro<'a> {
    pub estado: Option<Estado>,
    pub categoria: Option<&'a str>,
    pub sucursal: Option<&'a str>,
}

pub async fn listar_tickets(
    pool: &PgPool,
    filtro: &Filtro<'_>,
) -> Result<Vec<TicketFila>, sqlx::Error> {
    sqlx::query_as::<_, TicketFila>(SQL_LISTAR)
        .bind(filtro.estado.map(Estado::as_str))
        .bind(filtro.categoria)
        .bind(filtro.sucursal)
        .fetch_all(pool)
        .await
}

pub async fn contar_por_estado(
    pool: &PgPool,
    categoria: Option<&str>,
    sucursal: Option<&str>,
) -> Result<Vec<(String, i64)>, sqlx::Error> {
    sqlx::query_as::<_, (String, i64)>(
        "SELECT estado, COUNT(*) FROM tickets \
         WHERE ($1::text IS NULL OR categoria = $1) AND ($2::text IS NULL OR sucursal = $2) \
         GROUP BY estado",
    )
    .bind(categoria)
    .bind(sucursal)
    .fetch_all(pool)
    .await
}

pub async fn cambiar_estado(
    pool: &PgPool,
    id: Uuid,
    estado: Estado,
) -> Result<Option<TicketFila>, sqlx::Error> {
    sqlx::query_as::<_, TicketFila>(SQL_CAMBIAR_ESTADO)
        .bind(id)
        .bind(estado.as_str())
        .fetch_optional(pool)
        .await
}

pub async fn foto(pool: &PgPool, id: Uuid) -> Result<Option<(Vec<u8>, String)>, sqlx::Error> {
    let fila = sqlx::query_as::<_, (Vec<u8>, Option<String>)>(
        "SELECT foto, foto_mime FROM tickets WHERE id = $1 AND foto IS NOT NULL",
    )
    .bind(id)
    .fetch_optional(pool)
    .await?;
    Ok(fila.map(|(bytes, mime)| {
        (
            bytes,
            mime.unwrap_or_else(|| "application/octet-stream".into()),
        )
    }))
}
