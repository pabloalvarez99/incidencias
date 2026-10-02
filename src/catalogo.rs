// Carga shared/catalogo.json dentro del binario y lo valida una vez al arrancar.
// Es la única fuente de verdad para categorías, prioridades, sucursales y estados.
use std::collections::HashSet;

use serde::{Deserialize, Serialize};

use crate::modelos::Estado;

const JSON: &str = include_str!("../shared/catalogo.json");

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Catalogo {
    pub negocio: Negocio,
    pub sucursales: Vec<String>,
    pub categorias: Vec<Categoria>,
    pub prioridades: Vec<Prioridad>,
    pub estados: Vec<EstadoCatalogo>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Negocio {
    pub nombre: String,
    pub lema: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Categoria {
    pub id: String,
    pub label: String,
    pub icono: String,
    pub responsable: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Prioridad {
    pub id: String,
    pub label: String,
    pub descripcion: String,
    pub sla_minutos: Option<i64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EstadoCatalogo {
    pub id: String,
    pub label: String,
}

impl Catalogo {
    pub fn cargar() -> Result<Catalogo, String> {
        Catalogo::desde_json(JSON)
    }

    pub fn desde_json(texto: &str) -> Result<Catalogo, String> {
        let catalogo: Catalogo = serde_json::from_str(texto)
            .map_err(|e| format!("catalogo.json no se puede leer: {e}"))?;
        catalogo.validar()?;
        Ok(catalogo)
    }

    fn validar(&self) -> Result<(), String> {
        if self.negocio.nombre.trim().is_empty() {
            return Err("negocio.nombre está vacío".into());
        }
        sin_repetidos("sucursales", self.sucursales.iter().map(String::as_str))?;
        sin_repetidos("categorias", self.categorias.iter().map(|c| c.id.as_str()))?;
        sin_repetidos(
            "prioridades",
            self.prioridades.iter().map(|p| p.id.as_str()),
        )?;
        for categoria in &self.categorias {
            if categoria.responsable.trim().is_empty() {
                return Err(format!(
                    "la categoría {} no tiene responsable",
                    categoria.id
                ));
            }
        }
        for prioridad in &self.prioridades {
            if matches!(prioridad.sla_minutos, Some(minutos) if minutos <= 0) {
                return Err(format!(
                    "la prioridad {} tiene un sla_minutos que no es positivo",
                    prioridad.id
                ));
            }
        }
        let ids: Vec<&str> = self.estados.iter().map(|e| e.id.as_str()).collect();
        for estado in Estado::TODOS {
            if !ids.contains(&estado.as_str()) {
                return Err(format!("falta el estado {} en estados", estado.as_str()));
            }
        }
        if ids.len() != Estado::TODOS.len() {
            return Err("estados tiene ids que el sistema no conoce".into());
        }
        Ok(())
    }

    pub fn categoria(&self, id: &str) -> Option<&Categoria> {
        self.categorias.iter().find(|c| c.id == id)
    }

    pub fn prioridad(&self, id: &str) -> Option<&Prioridad> {
        self.prioridades.iter().find(|p| p.id == id)
    }

    pub fn tiene_sucursal(&self, nombre: &str) -> bool {
        self.sucursales.iter().any(|s| s == nombre)
    }

    /// Posición de la prioridad en el catálogo. Una prioridad desconocida va al final.
    pub fn rango_prioridad(&self, id: &str) -> usize {
        self.prioridades
            .iter()
            .position(|p| p.id == id)
            .unwrap_or(self.prioridades.len())
    }
}

fn sin_repetidos<'a>(nombre: &str, ids: impl Iterator<Item = &'a str>) -> Result<(), String> {
    let mut vistos = HashSet::new();
    let mut total = 0;
    for id in ids {
        total += 1;
        if id.trim().is_empty() {
            return Err(format!("{nombre} tiene un id vacío"));
        }
        if !vistos.insert(id) {
            return Err(format!("{nombre} repite el id {id}"));
        }
    }
    if total == 0 {
        return Err(format!("{nombre} está vacío"));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::Value;

    fn json_modificado(cambio: impl FnOnce(&mut Value)) -> String {
        let mut valor: Value = serde_json::from_str(JSON).unwrap();
        cambio(&mut valor);
        valor.to_string()
    }

    #[test]
    fn el_catalogo_incluido_es_valido() {
        let catalogo = Catalogo::cargar().expect("catalogo.json válido");
        assert_eq!(catalogo.sucursales.len(), 3);
        assert_eq!(catalogo.rango_prioridad("urgente"), 0);
        assert_eq!(catalogo.rango_prioridad("inexistente"), 4);
        assert!(catalogo.tiene_sucursal("Chihuahua"));
        assert!(catalogo.categoria("otro").is_some());
    }

    #[test]
    fn falla_si_falta_un_estado() {
        let texto = json_modificado(|v| {
            v["estados"].as_array_mut().unwrap().pop();
        });
        let error = Catalogo::desde_json(&texto).unwrap_err();
        assert!(error.contains("falta el estado resuelto"), "{error}");
    }

    #[test]
    fn falla_con_ids_repetidos() {
        let texto = json_modificado(|v| {
            v["categorias"][1]["id"] = Value::from("pedidos");
        });
        let error = Catalogo::desde_json(&texto).unwrap_err();
        assert!(error.contains("repite el id pedidos"), "{error}");
    }

    #[test]
    fn falla_con_sla_cero() {
        let texto = json_modificado(|v| {
            v["prioridades"][0]["sla_minutos"] = Value::from(0);
        });
        let error = Catalogo::desde_json(&texto).unwrap_err();
        assert!(error.contains("no es positivo"), "{error}");
    }
}
