// Usuario de la sesión: se pide una sola vez por token a GET /api/sesion y se guarda en una store
// externa, así la barra lo lee con useSyncExternalStore sin setState dentro de efectos.
import { useEffect, useSyncExternalStore } from "react";
import { obtenerSesion, type Usuario } from "@/lib/api";

// null guardado = ya se preguntó y no hay nombre que mostrar (falló o es la clave compartida).
const usuarios = new Map<string, Usuario | null>();
const enVuelo = new Set<string>();
const oyentes = new Set<() => void>();

function suscribir(oyente: () => void): () => void {
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
}

function pedir(token: string): void {
  if (usuarios.has(token) || enVuelo.has(token)) return;
  enVuelo.add(token);
  void obtenerSesion(token).then((r) => {
    enVuelo.delete(token);
    // "panel" es la clave compartida, no una persona.
    usuarios.set(token, r.ok && r.datos.id !== "panel" ? r.datos : null);
    for (const oyente of oyentes) oyente();
  });
}

function sinUsuario(): null {
  return null;
}

export function useUsuario(token: string | null): Usuario | null {
  useEffect(() => {
    if (token !== null) pedir(token);
  }, [token]);
  return useSyncExternalStore(suscribir, () => (token === null ? null : usuarios.get(token) ?? null), sinUsuario);
}
