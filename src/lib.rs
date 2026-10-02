// Biblioteca del backend de Incidencias. Expone los módulos que usa api/axum.rs.
// catalogo y modelos definen el dominio, sla las reglas, db el SQL, rutas el HTTP y app los une.
pub mod app;
pub mod catalogo;
pub mod db;
pub mod error;
pub mod modelos;
pub mod rutas;
pub mod sla;
