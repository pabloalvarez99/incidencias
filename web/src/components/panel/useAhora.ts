// Reloj del cliente como almacén externo que cambia cada 10 s. El render se queda puro y los textos
// "hace 12 min" o "vence en 2 h" se refrescan solos sin que cada tarjeta tenga su temporizador.
import { useSyncExternalStore } from "react";

const PASO_MS = 10_000;

function suscribir(avisar: () => void): () => void {
  // Se revisa cada segundo para que el cambio caiga justo en el límite de cada paso de 10 s.
  const id = setInterval(avisar, 1000);
  return () => clearInterval(id);
}

// Redondeado al paso para que el valor sea estable dentro de un mismo render.
function instante(): number {
  return Math.round(Date.now() / PASO_MS) * PASO_MS;
}

function instanteEnServidor(): number {
  return 0;
}

export function useAhoraMs(): number {
  return useSyncExternalStore(suscribir, instante, instanteEnServidor);
}
