// Arma el Router de Axum y el estado compartido entre peticiones.
// En la Fase 2 el estado suma el catálogo, la clave del panel y el pool perezoso de Postgres.
use std::sync::Arc;
use std::time::Instant;

use axum::Router;
use axum::extract::Request;
use axum::middleware::{self, Next};
use axum::response::Response;
use axum::routing::get;

use crate::rutas;

pub struct AppState {
    pub version: &'static str,
}

pub fn router() -> Router {
    let estado = Arc::new(AppState {
        version: env!("CARGO_PKG_VERSION"),
    });
    Router::new()
        .route("/api/health", get(rutas::health))
        .layer(middleware::from_fn(registrar_peticion))
        .with_state(estado)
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
