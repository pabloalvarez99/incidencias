// Arma el Router de Axum y el estado compartido entre peticiones.
// El pool de Postgres se crea perezosamente en la primera petición que lo necesita.
use std::sync::Arc;
use std::time::Instant;

use axum::Router;
use axum::extract::{DefaultBodyLimit, Request};
use axum::middleware::{self, Next};
use axum::response::Response;
use axum::routing::{get, patch, post};
use sqlx::PgPool;
use subtle::ConstantTimeEq as _;
use tokio::sync::OnceCell;

use crate::catalogo::Catalogo;
use crate::db;
use crate::error::AppError;
use crate::rutas;

pub const PANEL_KEY_MIN: usize = 16;
const CUERPO_MAX_BYTES: usize = 1024 * 1024;

pub struct AppState {
    pub version: &'static str,
    pub catalogo: Catalogo,
    panel_key: String,
    database_url: String,
    pool: OnceCell<PgPool>,
}

impl AppState {
    pub fn desde_entorno() -> AppState {
        let catalogo =
            Catalogo::cargar().unwrap_or_else(|e| panic!("shared/catalogo.json inválido: {e}"));
        let panel_key = std::env::var("PANEL_KEY").unwrap_or_default();
        if panel_key.chars().count() < PANEL_KEY_MIN {
            tracing::warn!(
                "PANEL_KEY falta o tiene menos de {PANEL_KEY_MIN} caracteres; el panel quedará cerrado"
            );
        }
        let database_url = std::env::var("DATABASE_URL").unwrap_or_default();
        if database_url.is_empty() {
            tracing::warn!("DATABASE_URL no está definida; la API fallará al tocar la base");
        }
        AppState {
            version: env!("CARGO_PKG_VERSION"),
            catalogo,
            panel_key,
            database_url,
            pool: OnceCell::new(),
        }
    }

    pub async fn pool(&self) -> Result<&PgPool, AppError> {
        if self.database_url.is_empty() {
            return Err(AppError::interno("La base de datos no está configurada."));
        }
        self.pool
            .get_or_try_init(|| db::conectar(&self.database_url))
            .await
            .map_err(AppError::from)
    }

    pub fn panel_configurado(&self) -> bool {
        self.panel_key.chars().count() >= PANEL_KEY_MIN
    }

    /// Compara la clave presentada con PANEL_KEY en tiempo constante.
    pub fn clave_valida(&self, presentada: &str) -> bool {
        if !self.panel_configurado() {
            return false;
        }
        let a = presentada.as_bytes();
        let b = self.panel_key.as_bytes();
        a.len() == b.len() && bool::from(a.ct_eq(b))
    }
}

pub fn router() -> Router {
    router_con(AppState::desde_entorno())
}

pub fn router_con(estado: AppState) -> Router {
    Router::new()
        .route("/api/health", get(rutas::health))
        .route("/api/config", get(rutas::config))
        .route(
            "/api/tickets",
            post(rutas::crear_ticket).get(rutas::listar_tickets),
        )
        .route("/api/tickets/{id}", patch(rutas::cambiar_estado))
        .route("/api/tickets/{id}/foto", get(rutas::foto))
        .route("/api/usuarios", post(rutas::crear_usuario))
        .route(
            "/api/sesion",
            post(rutas::iniciar_sesion).get(rutas::sesion_actual),
        )
        .fallback(rutas::no_encontrado)
        .layer(DefaultBodyLimit::max(CUERPO_MAX_BYTES))
        .layer(middleware::from_fn(registrar_peticion))
        .with_state(Arc::new(estado))
}

pub fn iniciar_logs() {
    tracing_subscriber::fmt()
        .with_writer(std::io::stderr)
        .with_target(false)
        .compact()
        .init();
}

async fn registrar_peticion(req: Request, next: Next) -> Response {
    let inicio = Instant::now();
    let metodo = req.method().clone();
    let ruta = req.uri().path().to_owned();
    let respuesta = next.run(req).await;
    tracing::info!(
        %metodo,
        ruta,
        status = respuesta.status().as_u16(),
        ms = inicio.elapsed().as_millis() as u64
    );
    respuesta
}
