// Tipos del dominio: Estado, la entrada cruda del cliente, el ticket validado y las vistas.
// NuevoTicket::validar es la única puerta de entrada; después de ella nadie vuelve a validar.
use base64::Engine as _;
use base64::engine::general_purpose::STANDARD as BASE64;
use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::Row as _;
use sqlx::postgres::PgRow;
use uuid::Uuid;

use crate::catalogo::Catalogo;
use crate::error::AppError;

pub const DESCRIPCION_MIN: usize = 10;
pub const DESCRIPCION_MAX: usize = 1000;
pub const REPORTANTE_MAX: usize = 80;
pub const FOTO_MAX_BYTES: usize = 500 * 1024;
pub const REPORTANTE_ANONIMO: &str = "Anónimo";

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Estado {
    Abierto,
    EnProceso,
    Resuelto,
}

impl Estado {
    pub const TODOS: [Estado; 3] = [Estado::Abierto, Estado::EnProceso, Estado::Resuelto];

    pub const fn as_str(self) -> &'static str {
        match self {
            Estado::Abierto => "abierto",
            Estado::EnProceso => "en_proceso",
            Estado::Resuelto => "resuelto",
        }
    }

    pub fn parse(texto: &str) -> Option<Estado> {
        Estado::TODOS.into_iter().find(|e| e.as_str() == texto)
    }
}

/// Lo que manda el cliente al crear un ticket. Se valida completo antes de tocar la base.
#[derive(Debug, Default, Deserialize)]
pub struct TicketEntrada {
    #[serde(default)]
    pub categoria: String,
    #[serde(default)]
    pub prioridad: String,
    #[serde(default)]
    pub sucursal: String,
    #[serde(default)]
    pub descripcion: String,
    pub reportante: Option<String>,
    pub foto_base64: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Foto {
    pub bytes: Vec<u8>,
    pub mime: &'static str,
}

/// Ticket ya validado contra el catálogo. Solo se construye con `validar`.
#[derive(Debug)]
pub struct NuevoTicket {
    pub categoria: String,
    pub prioridad: String,
    pub sucursal: String,
    pub descripcion: String,
    pub reportante: String,
    pub foto: Option<Foto>,
}

impl NuevoTicket {
    pub fn validar(entrada: TicketEntrada, catalogo: &Catalogo) -> Result<NuevoTicket, AppError> {
        let categoria = entrada.categoria.trim();
        if catalogo.categoria(categoria).is_none() {
            return Err(AppError::invalido(
                "CATEGORIA_INVALIDA",
                "Elige una categoría de la lista.",
            ));
        }
        let prioridad = entrada.prioridad.trim();
        if catalogo.prioridad(prioridad).is_none() {
            return Err(AppError::invalido(
                "PRIORIDAD_INVALIDA",
                "Elige qué tan urgente es.",
            ));
        }
        let sucursal = entrada.sucursal.trim();
        if !catalogo.tiene_sucursal(sucursal) {
            return Err(AppError::invalido(
                "SUCURSAL_INVALIDA",
                "Elige tu sucursal.",
            ));
        }
        let descripcion = entrada.descripcion.trim();
        let largo = descripcion.chars().count();
        if largo < DESCRIPCION_MIN {
            return Err(AppError::invalido(
                "DESCRIPCION_CORTA",
                format!("Cuéntanos qué pasó, mínimo {DESCRIPCION_MIN} caracteres."),
            ));
        }
        if largo > DESCRIPCION_MAX {
            return Err(AppError::invalido(
                "DESCRIPCION_LARGA",
                format!("La descripción no puede pasar de {DESCRIPCION_MAX} caracteres."),
            ));
        }
        let reportante = entrada.reportante.as_deref().map(str::trim).unwrap_or("");
        if reportante.chars().count() > REPORTANTE_MAX {
            return Err(AppError::invalido(
                "NOMBRE_LARGO",
                format!("Tu nombre no puede pasar de {REPORTANTE_MAX} caracteres."),
            ));
        }
        let reportante = if reportante.is_empty() {
            REPORTANTE_ANONIMO
        } else {
            reportante
        };
        let foto = match entrada.foto_base64.as_deref().map(str::trim) {
            Some(dato) if !dato.is_empty() => Some(Foto::desde_base64(dato)?),
            _ => None,
        };
        Ok(NuevoTicket {
            categoria: categoria.to_owned(),
            prioridad: prioridad.to_owned(),
            sucursal: sucursal.to_owned(),
            descripcion: descripcion.to_owned(),
            reportante: reportante.to_owned(),
            foto,
        })
    }
}

impl Foto {
    /// Acepta base64 puro o una data URL. El tipo sale de los bytes, no del prefijo.
    pub fn desde_base64(dato: &str) -> Result<Foto, AppError> {
        let sin_prefijo = dato
            .rsplit_once(";base64,")
            .map_or(dato, |(_, resto)| resto);
        let bytes = BASE64.decode(sin_prefijo).map_err(|_| {
            AppError::invalido("FOTO_INVALIDA", "No pudimos leer la foto. Prueba con otra.")
        })?;
        if bytes.len() > FOTO_MAX_BYTES {
            return Err(AppError::invalido(
                "FOTO_GRANDE",
                "La foto pesa más de 500 KB. Prueba con una más chica.",
            ));
        }
        let mime = detectar_mime(&bytes)
            .ok_or_else(|| AppError::invalido("FOTO_TIPO", "La foto debe ser JPG, PNG o WebP."))?;
        Ok(Foto { bytes, mime })
    }
}

pub fn detectar_mime(bytes: &[u8]) -> Option<&'static str> {
    if bytes.starts_with(&[0xFF, 0xD8, 0xFF]) {
        return Some("image/jpeg");
    }
    if bytes.starts_with(&[0x89, b'P', b'N', b'G', 0x0D, 0x0A, 0x1A, 0x0A]) {
        return Some("image/png");
    }
    if bytes.len() >= 12 && &bytes[0..4] == b"RIFF" && &bytes[8..12] == b"WEBP" {
        return Some("image/webp");
    }
    None
}

/// Fila de `tickets` sin los bytes de la foto. Es lo que devuelven las queries del panel.
#[derive(Debug, Clone)]
pub struct TicketFila {
    pub id: Uuid,
    pub folio_num: i64,
    pub categoria: String,
    pub prioridad: String,
    pub sucursal: String,
    pub descripcion: String,
    pub reportante: String,
    pub estado: String,
    pub tiene_foto: bool,
    pub creado_en: DateTime<Utc>,
    pub actualizado_en: DateTime<Utc>,
}

impl<'r> sqlx::FromRow<'r, PgRow> for TicketFila {
    fn from_row(row: &'r PgRow) -> Result<Self, sqlx::Error> {
        Ok(TicketFila {
            id: row.try_get("id")?,
            folio_num: row.try_get("folio_num")?,
            categoria: row.try_get("categoria")?,
            prioridad: row.try_get("prioridad")?,
            sucursal: row.try_get("sucursal")?,
            descripcion: row.try_get("descripcion")?,
            reportante: row.try_get("reportante")?,
            estado: row.try_get("estado")?,
            tiene_foto: row.try_get("tiene_foto")?,
            creado_en: row.try_get("creado_en")?,
            actualizado_en: row.try_get("actualizado_en")?,
        })
    }
}

/// Lo que ve el panel. El servidor ya calculó folio, responsable, vencimiento y orden.
#[derive(Debug, Clone, Serialize)]
pub struct TicketPanel {
    pub id: Uuid,
    pub folio: String,
    pub categoria: String,
    pub prioridad: String,
    pub sucursal: String,
    pub descripcion: String,
    pub reportante: String,
    pub estado: Estado,
    pub responsable: String,
    pub tiene_foto: bool,
    pub creado_en: DateTime<Utc>,
    pub actualizado_en: DateTime<Utc>,
    pub vence_en: Option<DateTime<Utc>>,
    pub vencido: bool,
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::http::StatusCode;

    fn catalogo() -> Catalogo {
        Catalogo::cargar().expect("catálogo válido")
    }

    fn entrada() -> TicketEntrada {
        TicketEntrada {
            categoria: "maquinaria".into(),
            prioridad: "alta".into(),
            sucursal: "Chihuahua".into(),
            descripcion: "La perforadora no arranca desde la mañana".into(),
            reportante: Some("  Ana  ".into()),
            foto_base64: None,
        }
    }

    fn error_de(entrada: TicketEntrada) -> AppError {
        NuevoTicket::validar(entrada, &catalogo()).unwrap_err()
    }

    #[test]
    fn acepta_un_reporte_valido_y_limpia_espacios() {
        let ticket = NuevoTicket::validar(entrada(), &catalogo()).unwrap();
        assert_eq!(ticket.reportante, "Ana");
        assert_eq!(ticket.categoria, "maquinaria");
        assert!(ticket.foto.is_none());
    }

    #[test]
    fn nombre_vacio_o_ausente_queda_anonimo() {
        let mut con_espacios = entrada();
        con_espacios.reportante = Some("   ".into());
        let ticket = NuevoTicket::validar(con_espacios, &catalogo()).unwrap();
        assert_eq!(ticket.reportante, REPORTANTE_ANONIMO);

        let mut sin_nombre = entrada();
        sin_nombre.reportante = None;
        let ticket = NuevoTicket::validar(sin_nombre, &catalogo()).unwrap();
        assert_eq!(ticket.reportante, REPORTANTE_ANONIMO);
    }

    #[test]
    fn rechaza_descripcion_corta_tras_recortar() {
        let mut corta = entrada();
        corta.descripcion = "   corta    ".into();
        let error = error_de(corta);
        assert_eq!(error.code, "DESCRIPCION_CORTA");
        assert_eq!(error.status, StatusCode::BAD_REQUEST);
    }

    #[test]
    fn acepta_mil_caracteres_y_rechaza_mil_uno() {
        let mut justa = entrada();
        justa.descripcion = "á".repeat(DESCRIPCION_MAX);
        assert!(NuevoTicket::validar(justa, &catalogo()).is_ok());

        let mut larga = entrada();
        larga.descripcion = "á".repeat(DESCRIPCION_MAX + 1);
        assert_eq!(error_de(larga).code, "DESCRIPCION_LARGA");
    }

    #[test]
    fn rechaza_valores_fuera_del_catalogo() {
        let mut categoria = entrada();
        categoria.categoria = "jardineria".into();
        assert_eq!(error_de(categoria).code, "CATEGORIA_INVALIDA");

        let mut prioridad = entrada();
        prioridad.prioridad = "critica".into();
        assert_eq!(error_de(prioridad).code, "PRIORIDAD_INVALIDA");

        let mut sucursal = entrada();
        sucursal.sucursal = "Marte".into();
        assert_eq!(error_de(sucursal).code, "SUCURSAL_INVALIDA");
    }

    #[test]
    fn rechaza_nombre_largo() {
        let mut largo = entrada();
        largo.reportante = Some("n".repeat(REPORTANTE_MAX + 1));
        assert_eq!(error_de(largo).code, "NOMBRE_LARGO");
    }

    #[test]
    fn detecta_el_tipo_por_los_bytes() {
        assert_eq!(detectar_mime(&[0xFF, 0xD8, 0xFF, 0xE0]), Some("image/jpeg"));
        assert_eq!(
            detectar_mime(&[0x89, b'P', b'N', b'G', 0x0D, 0x0A, 0x1A, 0x0A, 0]),
            Some("image/png")
        );
        assert_eq!(detectar_mime(b"RIFF\0\0\0\0WEBPVP8 "), Some("image/webp"));
        assert_eq!(detectar_mime(b"GIF89a"), None);
        assert_eq!(detectar_mime(b""), None);
    }

    #[test]
    fn acepta_foto_con_prefijo_data_url_e_ignora_el_mime_declarado() {
        let b64 = BASE64.encode([0xFF, 0xD8, 0xFF, 0xE0, 0, 0]);
        let foto = Foto::desde_base64(&format!("data:image/png;base64,{b64}")).unwrap();
        assert_eq!(foto.mime, "image/jpeg");
        assert_eq!(foto.bytes.len(), 6);
    }

    #[test]
    fn rechaza_foto_grande() {
        let mut bytes = vec![0xFF, 0xD8, 0xFF];
        bytes.resize(FOTO_MAX_BYTES + 1, 0);
        let error = Foto::desde_base64(&BASE64.encode(&bytes)).unwrap_err();
        assert_eq!(error.code, "FOTO_GRANDE");
    }

    #[test]
    fn rechaza_foto_que_no_es_imagen_y_base64_roto() {
        let error = Foto::desde_base64(&BASE64.encode(b"hola mundo")).unwrap_err();
        assert_eq!(error.code, "FOTO_TIPO");
        let error = Foto::desde_base64("###").unwrap_err();
        assert_eq!(error.code, "FOTO_INVALIDA");
    }

    #[test]
    fn estado_va_y_vuelve_por_serde_con_el_mismo_texto() {
        for estado in Estado::TODOS {
            let json = serde_json::to_string(&estado).unwrap();
            assert_eq!(json, format!("\"{}\"", estado.as_str()));
            assert_eq!(Estado::parse(estado.as_str()), Some(estado));
        }
        assert_eq!(Estado::parse("cerrado"), None);
    }
}
