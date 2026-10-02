// Handlers HTTP. Son delgados: validan la entrada, llaman a db y responden JSON.
// Cada handler devuelve un tipo que implementa IntoResponse; los errores son AppError.
use std::sync::Arc;

use axum::Json;
use axum::extract::State;
use serde_json::{Value, json};

use crate::app::AppState;

pub async fn health(State(estado): State<Arc<AppState>>) -> Json<Value> {
    Json(json!({ "ok": true, "version": estado.version, "db": "pendiente" }))
}
