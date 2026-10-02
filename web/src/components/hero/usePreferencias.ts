// Hooks de entorno para el héroe: preferencias del usuario (menos movimiento, ancho de pantalla),
// soporte de WebGL y visibilidad de la pestaña. Todos son seguros en SSR vía useSyncExternalStore.
import { useCallback, useSyncExternalStore } from "react";

function sinSuscripcion(): () => void {
  return () => {};
}

function falso(): boolean {
  return false;
}

function verdadero(): boolean {
  return true;
}

export function useConsultaMedia(consulta: string): boolean {
  const suscribir = useCallback(
    (avisar: () => void) => {
      const lista = window.matchMedia(consulta);
      lista.addEventListener("change", avisar);
      return () => lista.removeEventListener("change", avisar);
    },
    [consulta],
  );
  const leer = useCallback(() => window.matchMedia(consulta).matches, [consulta]);
  return useSyncExternalStore(suscribir, leer, falso);
}

export function usePrefiereMenosMovimiento(): boolean {
  return useConsultaMedia("(prefers-reduced-motion: reduce)");
}

// Se resuelve una sola vez: crear un contexto de prueba cuesta y el resultado no cambia en la sesión.
let soporteWebGL: boolean | null = null;

function detectarWebGL(): boolean {
  if (soporteWebGL !== null) return soporteWebGL;
  try {
    const lienzo = document.createElement("canvas");
    const gl = lienzo.getContext("webgl2") ?? lienzo.getContext("webgl");
    soporteWebGL = gl !== null;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    soporteWebGL = false;
  }
  return soporteWebGL;
}

export function useSoportaWebGL(): boolean {
  return useSyncExternalStore(sinSuscripcion, detectarWebGL, falso);
}

function suscribirVisibilidad(avisar: () => void): () => void {
  document.addEventListener("visibilitychange", avisar);
  return () => document.removeEventListener("visibilitychange", avisar);
}

function pestanaVisible(): boolean {
  return document.visibilityState === "visible";
}

export function usePestanaVisible(): boolean {
  return useSyncExternalStore(suscribirVisibilidad, pestanaVisible, verdadero);
}
