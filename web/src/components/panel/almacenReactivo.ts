// Vista reactiva de almacen.ts para useSyncExternalStore: la clave del panel y el catálogo cacheado
// se leen en el render sin duplicarlos en estado, y cambian al instante en todas las pestañas.
import { useSyncExternalStore } from "react";
import { borrar, guardar, leer, type ClaveAlmacen } from "@/lib/almacen";

const oyentes = new Set<() => void>();
// Respaldo para cuando localStorage no está disponible (modo privado, datos bloqueados).
const memoria = new Map<ClaveAlmacen, string>();

function avisar(): void {
  for (const oyente of oyentes) oyente();
}

function suscribir(oyente: () => void): () => void {
  oyentes.add(oyente);
  const alCambiarEnOtraPestana = () => {
    memoria.clear();
    oyente();
  };
  window.addEventListener("storage", alCambiarEnOtraPestana);
  return () => {
    oyentes.delete(oyente);
    window.removeEventListener("storage", alCambiarEnOtraPestana);
  };
}

function leerValor(clave: ClaveAlmacen): string | null {
  return leer(clave) ?? memoria.get(clave) ?? null;
}

function sinValorEnServidor(): undefined {
  return undefined;
}

export function guardarValor(clave: ClaveAlmacen, valor: string): void {
  memoria.set(clave, valor);
  guardar(clave, valor);
  avisar();
}

export function borrarValor(clave: ClaveAlmacen): void {
  memoria.delete(clave);
  borrar(clave);
  avisar();
}

// `undefined` solo en el servidor y durante la hidratación: todavía no sabemos qué hay guardado.
export function useValorGuardado(clave: ClaveAlmacen): string | null | undefined {
  return useSyncExternalStore(suscribir, () => leerValor(clave), sinValorEnServidor);
}
