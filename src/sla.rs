// Reglas de plazo y orden del panel. Funciones puras, sin base de datos ni HTTP.
// El servidor calcula vencimiento y orden; el frontend solo pinta lo que recibe.
use chrono::{DateTime, TimeDelta, Utc};

use crate::catalogo::Catalogo;
use crate::modelos::{Estado, TicketFila, TicketPanel};

pub fn folio(num: i64) -> String {
    format!("INC-{num:04}")
}

pub fn vencimiento(creado_en: DateTime<Utc>, sla_minutos: Option<i64>) -> Option<DateTime<Utc>> {
    let plazo = TimeDelta::try_minutes(sla_minutos?)?;
    creado_en.checked_add_signed(plazo)
}

pub fn esta_vencido(ahora: DateTime<Utc>, vence_en: Option<DateTime<Utc>>, estado: Estado) -> bool {
    estado != Estado::Resuelto && vence_en.is_some_and(|v| v < ahora)
}

pub fn al_panel(fila: TicketFila, ahora: DateTime<Utc>, catalogo: &Catalogo) -> TicketPanel {
    let estado = Estado::parse(&fila.estado).unwrap_or(Estado::Abierto);
    let sla = catalogo
        .prioridad(&fila.prioridad)
        .and_then(|p| p.sla_minutos);
    let vence_en = vencimiento(fila.creado_en, sla);
    let responsable = catalogo
        .categoria(&fila.categoria)
        .map(|c| c.responsable.clone())
        .unwrap_or_default();
    TicketPanel {
        id: fila.id,
        folio: folio(fila.folio_num),
        categoria: fila.categoria,
        prioridad: fila.prioridad,
        sucursal: fila.sucursal,
        descripcion: fila.descripcion,
        reportante: fila.reportante,
        estado,
        responsable,
        tiene_foto: fila.tiene_foto,
        creado_en: fila.creado_en,
        actualizado_en: fila.actualizado_en,
        vence_en,
        vencido: esta_vencido(ahora, vence_en, estado),
    }
}

/// Vencidos primero, luego por prioridad según el catálogo, luego los más antiguos primero.
pub fn ordenar(tickets: &mut [TicketPanel], catalogo: &Catalogo) {
    tickets.sort_by_key(|t| {
        (
            !t.vencido,
            catalogo.rango_prioridad(&t.prioridad),
            t.creado_en,
        )
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    use uuid::Uuid;

    fn catalogo() -> Catalogo {
        Catalogo::cargar().expect("catálogo válido")
    }

    fn ahora() -> DateTime<Utc> {
        "2026-10-02T12:00:00Z".parse().unwrap()
    }

    fn fila(prioridad: &str, estado: Estado, hace_minutos: i64) -> TicketFila {
        let creado_en = ahora() - TimeDelta::minutes(hace_minutos);
        TicketFila {
            id: Uuid::new_v4(),
            folio_num: hace_minutos,
            categoria: "maquinaria".into(),
            prioridad: prioridad.into(),
            sucursal: "Chihuahua".into(),
            descripcion: "descripción de prueba".into(),
            reportante: "PRUEBA".into(),
            estado: estado.as_str().into(),
            tiene_foto: false,
            creado_en,
            actualizado_en: creado_en,
        }
    }

    #[test]
    fn el_folio_tiene_al_menos_cuatro_digitos() {
        assert_eq!(folio(42), "INC-0042");
        assert_eq!(folio(7), "INC-0007");
        assert_eq!(folio(12345), "INC-12345");
    }

    #[test]
    fn baja_no_tiene_plazo_y_urgente_vence_a_las_cuatro_horas() {
        let creado = ahora();
        assert_eq!(vencimiento(creado, None), None);
        assert_eq!(
            vencimiento(creado, Some(240)),
            Some(creado + TimeDelta::hours(4))
        );
    }

    #[test]
    fn vencido_solo_si_paso_el_plazo_y_no_esta_resuelto() {
        let pasado = Some(ahora() - TimeDelta::minutes(1));
        let futuro = Some(ahora() + TimeDelta::minutes(1));
        assert!(esta_vencido(ahora(), pasado, Estado::Abierto));
        assert!(esta_vencido(ahora(), pasado, Estado::EnProceso));
        assert!(!esta_vencido(ahora(), pasado, Estado::Resuelto));
        assert!(!esta_vencido(ahora(), futuro, Estado::Abierto));
        assert!(!esta_vencido(ahora(), None, Estado::Abierto));
    }

    #[test]
    fn al_panel_calcula_folio_responsable_y_vencimiento() {
        let panel = al_panel(fila("urgente", Estado::Abierto, 300), ahora(), &catalogo());
        assert_eq!(panel.folio, "INC-0300");
        assert_eq!(panel.responsable, "Jefe de Taller");
        assert!(panel.vencido);
        assert_eq!(panel.vence_en, Some(ahora() - TimeDelta::minutes(60)));
    }

    #[test]
    fn ordena_vencidos_luego_prioridad_luego_antiguedad() {
        let catalogo = catalogo();
        let mut tickets: Vec<TicketPanel> = vec![
            fila("baja", Estado::Abierto, 10_000),
            fila("urgente", Estado::Abierto, 5),
            fila("alta", Estado::EnProceso, 3_000),
            fila("media", Estado::Abierto, 500),
            fila("media", Estado::Abierto, 50),
            fila("urgente", Estado::Resuelto, 3_001),
        ]
        .into_iter()
        .map(|f| al_panel(f, ahora(), &catalogo))
        .collect();

        ordenar(&mut tickets, &catalogo);

        // Solo el "alta" de hace 3000 min está vencido (SLA 2880). El urgente resuelto nunca
        // vence, pero ordena por prioridad y antigüedad: va antes que el urgente de hace 5 min.
        let folios: Vec<&str> = tickets.iter().map(|t| t.folio.as_str()).collect();
        assert_eq!(
            folios,
            vec![
                "INC-3000",
                "INC-3001",
                "INC-0005",
                "INC-0500",
                "INC-0050",
                "INC-10000"
            ]
        );
        assert!(tickets[0].vencido && tickets[0].prioridad == "alta");
        assert!(tickets[1].estado == Estado::Resuelto && !tickets[1].vencido);
    }
}
