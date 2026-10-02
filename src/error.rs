// Error único de la API. Se convierte en JSON {error, code} con el status HTTP correcto.
// Los mensajes hablan al usuario en español; el detalle técnico va al log.
use axum::Json;
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use serde_json::json;

#[derive(Debug)]
pub struct AppError {
    pub status: StatusCode,
    pub code: &'static str,
    pub mensaje: String,
}

impl AppError {
    pub fn invalido(code: &'static str, mensaje: impl Into<String>) -> Self {
        Self {
            status: StatusCode::BAD_REQUEST,
            code,
            mensaje: mensaje.into(),
        }
    }

    pub fn no_autorizado() -> Self {
        Self {
            status: StatusCode::UNAUTHORIZED,
            code: "CLAVE_INCORRECTA",
            mensaje: "La clave del panel no es correcta.".into(),
        }
    }

    pub fn no_encontrado(mensaje: impl Into<String>) -> Self {
        Self {
            status: StatusCode::NOT_FOUND,
            code: "NO_ENCONTRADO",
            mensaje: mensaje.into(),
        }
    }

    pub fn interno(mensaje: impl Into<String>) -> Self {
        Self {
            status: StatusCode::INTERNAL_SERVER_ERROR,
            code: "ERROR_INTERNO",
            mensaje: mensaje.into(),
        }
    }
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let cuerpo = json!({ "error": self.mensaje, "code": self.code });
        (self.status, Json(cuerpo)).into_response()
    }
}

impl From<sqlx::Error> for AppError {
    fn from(err: sqlx::Error) -> Self {
        tracing::error!(error = %err, "fallo de base de datos");
        Self::interno("No pudimos hablar con la base de datos. Intenta de nuevo en un momento.")
    }
}
