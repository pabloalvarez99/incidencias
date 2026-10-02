// Cuentas del panel: validación de alta y login, hash de contraseña, token de sesión y quién entró.
// NuevoUsuario::validar es la única frontera; el Usuario que sale a JSON nunca lleva el hash.
use argon2::Argon2;
use argon2::password_hash::phc::PasswordHash;
use argon2::password_hash::{PasswordHasher as _, PasswordVerifier as _};
use chrono::{DateTime, Duration, Utc};
use rand::Rng as _;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use sqlx::Row as _;
use sqlx::postgres::PgRow;
use uuid::Uuid;

use crate::error::AppError;

pub const NOMBRE_MIN: usize = 2;
pub const NOMBRE_MAX: usize = 80;
pub const EMAIL_MAX: usize = 120;
pub const PASSWORD_MIN: usize = 8;
pub const PASSWORD_MAX: usize = 128;
pub const SESION_DIAS: i64 = 30;
pub const TOKEN_BYTES: usize = 32;
pub const ROL_ADMIN: &str = "admin";
pub const ROL_ENCARGADO: &str = "encargado";

/// Usuario tal como lo ve el cliente. Se construye desde la base, sin la contraseña.
#[derive(Debug, Clone, Serialize)]
pub struct Usuario {
    pub id: Uuid,
    pub nombre: String,
    pub email: String,
    pub rol: String,
}

impl<'r> sqlx::FromRow<'r, PgRow> for Usuario {
    fn from_row(row: &'r PgRow) -> Result<Self, sqlx::Error> {
        Ok(Usuario {
            id: row.try_get("id")?,
            nombre: row.try_get("nombre")?,
            email: row.try_get("email")?,
            rol: row.try_get("rol")?,
        })
    }
}

/// Lo que manda el cliente al crear una cuenta. Se valida completo antes de tocar la base.
#[derive(Debug, Default, Deserialize)]
pub struct UsuarioEntrada {
    #[serde(default)]
    pub nombre: String,
    #[serde(default)]
    pub email: String,
    #[serde(default)]
    pub password: String,
}

/// Alta ya validada. La contraseña sigue en claro hasta `hashear`, justo antes de insertar.
#[derive(Debug)]
pub struct NuevoUsuario {
    pub nombre: String,
    pub email: String,
    pub password: String,
}

impl NuevoUsuario {
    pub fn validar(entrada: UsuarioEntrada) -> Result<NuevoUsuario, AppError> {
        let nombre = entrada.nombre.trim();
        let largo = nombre.chars().count();
        if largo < NOMBRE_MIN {
            return Err(AppError::invalido(
                "NOMBRE_CORTO",
                format!("Tu nombre debe tener al menos {NOMBRE_MIN} caracteres."),
            ));
        }
        if largo > NOMBRE_MAX {
            return Err(AppError::invalido(
                "NOMBRE_LARGO",
                format!("Tu nombre no puede pasar de {NOMBRE_MAX} caracteres."),
            ));
        }
        let email = normalizar_email(&entrada.email)?;
        let password = validar_password(&entrada.password)?;
        Ok(NuevoUsuario {
            nombre: nombre.to_owned(),
            email,
            password: password.to_owned(),
        })
    }
}

/// Lo que manda el cliente al iniciar sesión. Solo se normaliza el correo; la contraseña se compara tal cual.
#[derive(Debug, Default, Deserialize)]
pub struct Credenciales {
    #[serde(default)]
    pub email: String,
    #[serde(default)]
    pub password: String,
}

impl Credenciales {
    /// Devuelve el correo en minúsculas. Un correo con forma inválida no existe, así que es 401.
    pub fn email_normalizado(&self) -> Result<String, AppError> {
        normalizar_email(&self.email).map_err(|_| credenciales_invalidas())
    }
}

/// Quién abrió el panel: la clave compartida o una cuenta con sesión vigente.
#[derive(Debug, Clone)]
pub enum Acceso {
    Panel,
    Usuario(Usuario),
}

impl Acceso {
    pub fn perfil(&self) -> Value {
        match self {
            Acceso::Panel => json!({
                "id": "panel",
                "nombre": "Clave del panel",
                "email": "",
                "rol": ROL_ADMIN,
            }),
            Acceso::Usuario(usuario) => json!(usuario),
        }
    }
}

pub fn credenciales_invalidas() -> AppError {
    AppError {
        status: axum::http::StatusCode::UNAUTHORIZED,
        code: "CREDENCIALES_INVALIDAS",
        mensaje: "Correo o contraseña incorrectos.".into(),
    }
}

pub fn email_en_uso() -> AppError {
    AppError {
        status: axum::http::StatusCode::CONFLICT,
        code: "EMAIL_EN_USO",
        mensaje: "Ya existe una cuenta con ese correo.".into(),
    }
}

fn normalizar_email(crudo: &str) -> Result<String, AppError> {
    let email = crudo.trim().to_lowercase();
    let invalido = || AppError::invalido("EMAIL_INVALIDO", "Escribe un correo válido.");
    if email.chars().count() > EMAIL_MAX {
        return Err(AppError::invalido(
            "EMAIL_LARGO",
            format!("El correo no puede pasar de {EMAIL_MAX} caracteres."),
        ));
    }
    if email.chars().any(char::is_whitespace) {
        return Err(invalido());
    }
    let (local, dominio) = email.split_once('@').ok_or_else(invalido)?;
    if local.is_empty() || dominio.contains('@') {
        return Err(invalido());
    }
    let (antes, despues) = dominio.rsplit_once('.').ok_or_else(invalido)?;
    if antes.is_empty() || despues.is_empty() || antes.starts_with('.') || antes.ends_with('.') {
        return Err(invalido());
    }
    Ok(email)
}

fn validar_password(password: &str) -> Result<&str, AppError> {
    let largo = password.chars().count();
    if largo < PASSWORD_MIN {
        return Err(AppError::invalido(
            "PASSWORD_CORTA",
            format!("La contraseña debe tener al menos {PASSWORD_MIN} caracteres."),
        ));
    }
    if largo > PASSWORD_MAX {
        return Err(AppError::invalido(
            "PASSWORD_LARGA",
            format!("La contraseña no puede pasar de {PASSWORD_MAX} caracteres."),
        ));
    }
    Ok(password)
}

/// Argon2id con sal aleatoria. Devuelve la cadena PHC completa, lista para guardar.
pub fn hashear(password: &str) -> Result<String, AppError> {
    Argon2::default()
        .hash_password(password.as_bytes())
        .map(|h| h.to_string())
        .map_err(|err| {
            tracing::error!(error = %err, "no se pudo hashear la contraseña");
            AppError::interno("No pudimos crear la cuenta. Intenta de nuevo en un momento.")
        })
}

/// Compara la contraseña con el hash guardado. Un hash corrupto cuenta como contraseña incorrecta.
pub fn verificar(password: &str, hash: &str) -> bool {
    PasswordHash::new(hash).is_ok_and(|parsed| {
        Argon2::default()
            .verify_password(password.as_bytes(), &parsed)
            .is_ok()
    })
}

/// Token de sesión: 32 bytes del generador criptográfico, en hexadecimal (64 caracteres).
pub fn nuevo_token() -> String {
    let mut bytes = [0u8; TOKEN_BYTES];
    rand::rng().fill_bytes(&mut bytes);
    bytes.iter().map(|b| format!("{b:02x}")).collect()
}

/// Un token que no tiene la forma de `nuevo_token` no puede estar en la base; evita la consulta.
pub fn parece_token(texto: &str) -> bool {
    texto.len() == TOKEN_BYTES * 2 && texto.bytes().all(|b| b.is_ascii_hexdigit())
}

pub fn expiracion_desde(ahora: DateTime<Utc>) -> DateTime<Utc> {
    ahora + Duration::days(SESION_DIAS)
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::http::StatusCode;

    fn entrada() -> UsuarioEntrada {
        UsuarioEntrada {
            nombre: "  Ana Pérez  ".into(),
            email: "  Ana.Perez@MCH.com ".into(),
            password: "secreto-largo".into(),
        }
    }

    fn error_de(entrada: UsuarioEntrada) -> AppError {
        NuevoUsuario::validar(entrada).unwrap_err()
    }

    #[test]
    fn acepta_un_alta_valida_y_pasa_el_email_a_minusculas() {
        let nuevo = NuevoUsuario::validar(entrada()).unwrap();
        assert_eq!(nuevo.nombre, "Ana Pérez");
        assert_eq!(nuevo.email, "ana.perez@mch.com");
        assert_eq!(nuevo.password, "secreto-largo");
    }

    #[test]
    fn rechaza_nombre_corto_o_largo_tras_recortar() {
        let mut corto = entrada();
        corto.nombre = "  A ".into();
        let error = error_de(corto);
        assert_eq!(error.code, "NOMBRE_CORTO");
        assert_eq!(error.status, StatusCode::BAD_REQUEST);

        let mut largo = entrada();
        largo.nombre = "n".repeat(NOMBRE_MAX + 1);
        assert_eq!(error_de(largo).code, "NOMBRE_LARGO");
    }

    #[test]
    fn rechaza_emails_mal_formados() {
        for malo in [
            "",
            "sin-arroba.com",
            "sin-punto@dominio",
            "@dominio.com",
            "ana@.com",
            "ana@dominio.",
            "ana@dom@inio.com",
            "ana perez@dominio.com",
        ] {
            let mut e = entrada();
            e.email = malo.into();
            assert_eq!(error_de(e).code, "EMAIL_INVALIDO", "email {malo:?}");
        }
        let mut largo = entrada();
        largo.email = format!("{}@mch.com", "a".repeat(EMAIL_MAX));
        assert_eq!(error_de(largo).code, "EMAIL_LARGO");
    }

    #[test]
    fn rechaza_password_corta_o_larga() {
        let mut corta = entrada();
        corta.password = "1234567".into();
        assert_eq!(error_de(corta).code, "PASSWORD_CORTA");

        let mut justa = entrada();
        justa.password = "12345678".into();
        assert!(NuevoUsuario::validar(justa).is_ok());

        let mut larga = entrada();
        larga.password = "x".repeat(PASSWORD_MAX + 1);
        assert_eq!(error_de(larga).code, "PASSWORD_LARGA");
    }

    #[test]
    fn credenciales_normalizan_el_email_y_un_email_roto_es_401() {
        let cred = Credenciales {
            email: " Ana@MCH.com ".into(),
            password: "x".into(),
        };
        assert_eq!(cred.email_normalizado().unwrap(), "ana@mch.com");
        let rota = Credenciales {
            email: "nada".into(),
            password: "x".into(),
        };
        let error = rota.email_normalizado().unwrap_err();
        assert_eq!(error.code, "CREDENCIALES_INVALIDAS");
        assert_eq!(error.status, StatusCode::UNAUTHORIZED);
    }

    #[test]
    fn el_hash_verifica_la_contrasena_correcta_y_rechaza_otra() {
        let hash = hashear("secreto-largo").unwrap();
        assert!(hash.starts_with("$argon2id$"));
        assert!(verificar("secreto-largo", &hash));
        assert!(!verificar("secreto-largO", &hash));
        assert!(!verificar("secreto-largo", "no-es-un-hash"));
    }

    #[test]
    fn dos_hashes_de_la_misma_contrasena_usan_sales_distintas() {
        assert_ne!(
            hashear("secreto-largo").unwrap(),
            hashear("secreto-largo").unwrap()
        );
    }

    #[test]
    fn el_token_son_64_hex_y_no_se_repite() {
        let a = nuevo_token();
        let b = nuevo_token();
        assert_eq!(a.len(), 64);
        assert!(a.bytes().all(|c| c.is_ascii_hexdigit()));
        assert!(parece_token(&a));
        assert_ne!(a, b);
        assert!(!parece_token("incorrecta-incorrecta"));
        assert!(!parece_token(&a[..63]));
    }

    #[test]
    fn la_sesion_expira_en_treinta_dias_y_el_perfil_del_panel_es_admin() {
        let ahora = Utc::now();
        assert_eq!(expiracion_desde(ahora) - ahora, Duration::days(30));
        let perfil = Acceso::Panel.perfil();
        assert_eq!(perfil["id"], "panel");
        assert_eq!(perfil["rol"], "admin");
        let usuario = Usuario {
            id: Uuid::nil(),
            nombre: "Ana".into(),
            email: "ana@mch.com".into(),
            rol: ROL_ENCARGADO.into(),
        };
        let json = serde_json::to_string(&Acceso::Usuario(usuario).perfil()).unwrap();
        assert!(!json.contains("password"));
        assert!(json.contains("\"email\":\"ana@mch.com\""));
    }
}
