// Handlers HTTP. Son delgados: validan la entrada, llaman a db y responden JSON.
// Cada handler devuelve un tipo que implementa IntoResponse; los errores son AppError.
use std::sync::Arc;

use axum::Json;
use axum::extract::rejection::{JsonRejection, PathRejection, QueryRejection};
use axum::extract::{Path, Query, State};
use axum::http::header::{AUTHORIZATION, CACHE_CONTROL, CONTENT_TYPE};
use axum::http::{HeaderMap, StatusCode};
use axum::response::{IntoResponse, Response};
use chrono::Utc;
use serde::Deserialize;
use serde_json::{Value, json};
use uuid::Uuid;

use crate::app::AppState;
use crate::db::{self, Filtro};
use crate::error::AppError;
use crate::modelos::{Estado, NuevoTicket, TicketEntrada, TicketPanel};
use crate::sla;

pub async fn health(State(app): State<Arc<AppState>>) -> Json<Value> {
    let db = match app.pool().await {
        Ok(pool) => match db::ping(pool).await {
            Ok(()) => "ok",
            Err(err) => {
                tracing::error!(error = %err, "health: la base no responde");
                "error"
            }
        },
        Err(_) => "error",
    };
    Json(json!({ "ok": true, "version": app.version, "db": db }))
}

pub async fn config(State(app): State<Arc<AppState>>) -> impl IntoResponse {
    (
        [(CACHE_CONTROL, "public, max-age=60")],
        Json(app.catalogo.clone()),
    )
}

pub async fn crear_ticket(
    State(app): State<Arc<AppState>>,
    cuerpo: Result<Json<TicketEntrada>, JsonRejection>,
) -> Result<impl IntoResponse, AppError> {
    let Json(entrada) = cuerpo.map_err(json_invalido)?;
    let nuevo = NuevoTicket::validar(entrada, &app.catalogo)?;
    let responsable = app
        .catalogo
        .categoria(&nuevo.categoria)
        .map(|c| c.responsable.clone())
        .unwrap_or_default();
    let pool = app.pool().await?;
    let (id, folio_num) = db::crear_ticket(pool, &nuevo).await?;
    tracing::info!(
        folio = folio_num,
        categoria = %nuevo.categoria,
        prioridad = %nuevo.prioridad,
        "ticket creado"
    );
    Ok((
        StatusCode::CREATED,
        Json(json!({ "id": id, "folio": sla::folio(folio_num), "responsable": responsable })),
    ))
}

#[derive(Debug, Default, Deserialize)]
pub struct ConsultaLista {
    estado: Option<String>,
    categoria: Option<String>,
    sucursal: Option<String>,
}

pub async fn listar_tickets(
    State(app): State<Arc<AppState>>,
    headers: HeaderMap,
    consulta: Result<Query<ConsultaLista>, QueryRejection>,
) -> Result<Json<Value>, AppError> {
    exigir_clave(&app, &headers)?;
    let Query(consulta) =
        consulta.map_err(|_| AppError::invalido("FILTRO_INVALIDO", "No entendimos el filtro."))?;
    let estado = match limpiar(consulta.estado.as_deref()) {
        None => None,
        Some(texto) => Some(
            Estado::parse(texto)
                .ok_or_else(|| AppError::invalido("ESTADO_INVALIDO", "Ese estado no existe."))?,
        ),
    };
    let categoria = limpiar(consulta.categoria.as_deref());
    if categoria.is_some_and(|c| app.catalogo.categoria(c).is_none()) {
        return Err(AppError::invalido(
            "CATEGORIA_INVALIDA",
            "Esa categoría no existe.",
        ));
    }
    let sucursal = limpiar(consulta.sucursal.as_deref());
    if sucursal.is_some_and(|s| !app.catalogo.tiene_sucursal(s)) {
        return Err(AppError::invalido(
            "SUCURSAL_INVALIDA",
            "Esa sucursal no existe.",
        ));
    }

    let pool = app.pool().await?;
    let filtro = Filtro {
        estado,
        categoria,
        sucursal,
    };
    let filas = db::listar_tickets(pool, &filtro).await?;
    let conteos = db::contar_por_estado(pool, categoria, sucursal).await?;
    let ahora = Utc::now();
    let mut tickets: Vec<TicketPanel> = filas
        .into_iter()
        .map(|f| sla::al_panel(f, ahora, &app.catalogo))
        .collect();
    sla::ordenar(&mut tickets, &app.catalogo);
    Ok(Json(json!({
        "tickets": tickets,
        "conteos": conteos_json(&conteos),
        "ahora": ahora,
    })))
}

#[derive(Debug, Deserialize)]
pub struct CambioEstado {
    #[serde(default)]
    estado: String,
}

pub async fn cambiar_estado(
    State(app): State<Arc<AppState>>,
    headers: HeaderMap,
    id: Result<Path<Uuid>, PathRejection>,
    cuerpo: Result<Json<CambioEstado>, JsonRejection>,
) -> Result<Json<TicketPanel>, AppError> {
    exigir_clave(&app, &headers)?;
    let Path(id) = id.map_err(|_| ticket_no_encontrado())?;
    let Json(cambio) = cuerpo.map_err(json_invalido)?;
    let estado = Estado::parse(cambio.estado.trim())
        .ok_or_else(|| AppError::invalido("ESTADO_INVALIDO", "Ese estado no existe."))?;
    let pool = app.pool().await?;
    let fila = db::cambiar_estado(pool, id, estado)
        .await?
        .ok_or_else(ticket_no_encontrado)?;
    Ok(Json(sla::al_panel(fila, Utc::now(), &app.catalogo)))
}

pub async fn foto(
    State(app): State<Arc<AppState>>,
    id: Result<Path<Uuid>, PathRejection>,
) -> Result<Response, AppError> {
    let Path(id) = id.map_err(|_| ticket_no_encontrado())?;
    let pool = app.pool().await?;
    let (bytes, mime) = db::foto(pool, id)
        .await?
        .ok_or_else(|| AppError::no_encontrado("Este reporte no tiene foto."))?;
    Ok((
        [
            (CONTENT_TYPE, mime),
            (CACHE_CONTROL, "private, max-age=3600".to_owned()),
        ],
        bytes,
    )
        .into_response())
}

pub async fn no_encontrado() -> AppError {
    AppError::no_encontrado("Esa ruta no existe.")
}

fn exigir_clave(app: &AppState, headers: &HeaderMap) -> Result<(), AppError> {
    if !app.panel_configurado() {
        return Err(AppError {
            status: StatusCode::SERVICE_UNAVAILABLE,
            code: "PANEL_SIN_CLAVE",
            mensaje: "El panel no tiene clave configurada. Define PANEL_KEY en el servidor.".into(),
        });
    }
    let presentada = headers
        .get(AUTHORIZATION)
        .and_then(|v| v.to_str().ok())
        .and_then(|v| v.strip_prefix("Bearer "))
        .map(str::trim)
        .unwrap_or("");
    if presentada.is_empty() {
        return Err(AppError {
            status: StatusCode::UNAUTHORIZED,
            code: "CLAVE_FALTANTE",
            mensaje: "Ingresa la clave del panel.".into(),
        });
    }
    if !app.clave_valida(presentada) {
        return Err(AppError::no_autorizado());
    }
    Ok(())
}

fn limpiar(valor: Option<&str>) -> Option<&str> {
    valor.map(str::trim).filter(|v| !v.is_empty())
}

fn conteos_json(conteos: &[(String, i64)]) -> Value {
    let mut salida = serde_json::Map::new();
    let mut total = 0;
    for estado in Estado::TODOS {
        let n: i64 = conteos
            .iter()
            .filter(|(e, _)| e == estado.as_str())
            .map(|(_, n)| *n)
            .sum();
        total += n;
        salida.insert(estado.as_str().to_owned(), json!(n));
    }
    salida.insert("todos".to_owned(), json!(total));
    Value::Object(salida)
}

fn json_invalido(rechazo: JsonRejection) -> AppError {
    match rechazo {
        JsonRejection::BytesRejection(_) => AppError {
            status: StatusCode::PAYLOAD_TOO_LARGE,
            code: "CUERPO_GRANDE",
            mensaje: "El reporte es demasiado grande. Prueba con una foto más chica.".into(),
        },
        _ => AppError::invalido(
            "JSON_INVALIDO",
            "No pudimos leer los datos del reporte. Intenta de nuevo.",
        ),
    }
}

fn ticket_no_encontrado() -> AppError {
    AppError::no_encontrado("No encontramos ese reporte.")
}
