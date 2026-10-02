// El catálogo como store externo: pinta primero la copia guardada en el navegador y la refresca
// desde la API. useSyncExternalStore evita que la hidratación choque con localStorage.
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { type Catalogo, type ErrorApi, obtenerCatalogo, parsearCatalogo } from "@/lib/api";
import { guardarJson, leerJson } from "@/lib/almacen";

let actual: Catalogo | null = null;
let leido = false;
const oyentes = new Set<() => void>();

function instantanea(): Catalogo | null {
  if (!leido) {
    leido = true;
    actual = leerJson("catalogo", parsearCatalogo);
  }
  return actual;
}

function enServidor(): null {
  return null;
}

function suscribir(oyente: () => void): () => void {
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
}

function publicar(catalogo: Catalogo): void {
  actual = catalogo;
  leido = true;
  guardarJson("catalogo", catalogo);
  for (const oyente of oyentes) oyente();
}

export interface EstadoCatalogo {
  catalogo: Catalogo | null;
  fallo: ErrorApi | null;
  reintentar: () => void;
}

export function useCatalogo(): EstadoCatalogo {
  const catalogo = useSyncExternalStore(suscribir, instantanea, enServidor);
  const [fallo, setFallo] = useState<ErrorApi | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    void obtenerCatalogo().then((resultado) => {
      if (!vigente) return;
      if (!resultado.ok) {
        setFallo(resultado.error);
        return;
      }
      setFallo(null);
      if (JSON.stringify(resultado.datos) !== JSON.stringify(actual)) publicar(resultado.datos);
    });
    return () => {
      vigente = false;
    };
  }, [intento]);

  const reintentar = useCallback(() => setIntento((n) => n + 1), []);
  return { catalogo, fallo, reintentar };
}
