// Catálogo con caché: pinta al instante el que quedó guardado y lo renueva desde la API en segundo
// plano. Comparte la clave "catalogo" del almacén con la página de reporte.
import { useEffect, useMemo } from "react";
import { obtenerCatalogo, parsearCatalogo, type Catalogo } from "@/lib/api";
import { guardarValor, useValorGuardado } from "./almacenReactivo";

function parsearCrudo(crudo: string): Catalogo | null {
  try {
    const valor: unknown = JSON.parse(crudo);
    return parsearCatalogo(valor);
  } catch {
    return null;
  }
}

export function useCatalogo(): Catalogo | null {
  const crudo = useValorGuardado("catalogo");
  const catalogo = useMemo(() => (typeof crudo === "string" ? parsearCrudo(crudo) : null), [crudo]);

  useEffect(() => {
    let vigente = true;
    void obtenerCatalogo().then((r) => {
      if (vigente && r.ok) guardarValor("catalogo", JSON.stringify(r.datos));
    });
    return () => {
      vigente = false;
    };
  }, []);

  return catalogo;
}
