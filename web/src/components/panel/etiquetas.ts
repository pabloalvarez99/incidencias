// Etiquetas legibles del panel: nombres de pestañas, respaldos mientras el catálogo no ha llegado
// y los mensajes de lista vacía según el filtro.
import { ESTADOS, type Catalogo, type EstadoCatalogo, type EstadoId } from "@/lib/api";
import type { EstadoFiltro } from "./usePanel";

export const PESTANAS: readonly EstadoFiltro[] = ["abierto", "en_proceso", "resuelto", "todos"];

export const ETIQUETAS_PESTANA: Record<EstadoFiltro, string> = {
  abierto: "Abiertos",
  en_proceso: "En proceso",
  resuelto: "Resueltos",
  todos: "Todos",
};

const ETIQUETAS_ESTADO: Record<EstadoId, string> = {
  abierto: "Abierto",
  en_proceso: "En proceso",
  resuelto: "Resuelto",
};

function capitalizar(id: string): string {
  const texto = id.replace(/_/g, " ");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function etiquetaPrioridad(catalogo: Catalogo | null, id: string): string {
  return catalogo?.prioridades.find((p) => p.id === id)?.label ?? capitalizar(id);
}

export function etiquetaCategoria(catalogo: Catalogo | null, id: string): string {
  return catalogo?.categorias.find((c) => c.id === id)?.label ?? capitalizar(id);
}

export function opcionesEstado(catalogo: Catalogo | null): EstadoCatalogo[] {
  return catalogo?.estados ?? ESTADOS.map((id) => ({ id, label: ETIQUETAS_ESTADO[id] }));
}

export function mensajeVacio(estado: EstadoFiltro, categoria: string | null): string {
  switch (estado) {
    case "abierto":
      return categoria === null ? "Nada abierto. Buen trabajo." : `Nada abierto en ${categoria}. Buen trabajo.`;
    case "en_proceso":
      return "Nada en proceso.";
    case "resuelto":
      return "No hay reportes resueltos todavía.";
    case "todos":
      return "Todavía no hay reportes.";
  }
}
