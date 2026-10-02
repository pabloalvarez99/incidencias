// Máquina de estados del panel: clave, carga de la lista, polling y cambios de estado optimistas.
// Las vistas solo pintan la `Sesion` que sale de aquí; el orden de los tickets es el del servidor.
import { useCallback, useEffect, useRef, useState } from "react";
import {
  cambiarEstado,
  listarTickets,
  type EstadoId,
  type FiltroLista,
  type ListaTickets,
  type TicketPanel,
} from "@/lib/api";
import { desfaseServidor } from "@/lib/formato";
import { borrarValor, guardarValor, useValorGuardado } from "./almacenReactivo";
import type { Avisar } from "./Toasts";

export type EstadoFiltro = EstadoId | "todos";

export interface Filtro {
  estado: EstadoFiltro;
  categoria: string | null;
}

export const FILTRO_INICIAL: Filtro = { estado: "abierto", categoria: null };
export const MENSAJE_CLAVE_INCORRECTA = "La clave del panel no es correcta.";
const INTERVALO_POLLING_MS = 20_000;

interface Lista {
  datos: ListaTickets;
  actualizadoEn: number;
  desfase: number;
  refrescando: boolean;
  fallo: string | null;
}

type Carga = { fase: "cargando" } | { fase: "error"; mensaje: string } | ({ fase: "lista" } & Lista);

export type Sesion =
  | { fase: "iniciando" }
  | { fase: "sin_clave"; error: string | null }
  | { fase: "cargando"; clave: string }
  | { fase: "error"; clave: string; mensaje: string }
  | ({ fase: "lista"; clave: string } & Lista);

export interface ControlesPanel {
  sesion: Sesion;
  filtro: Filtro;
  entrar: (clave: string) => Promise<void>;
  salir: () => void;
  recargar: () => void;
  reintentar: () => void;
  cambiarFiltro: (filtro: Filtro) => void;
  cambiarEstadoTicket: (ticket: TicketPanel, nuevo: EstadoId, etiquetaNuevo: string) => Promise<void>;
}

function componerSesion(clave: string | null | undefined, carga: Carga, errorClave: string | null): Sesion {
  if (clave === undefined) return { fase: "iniciando" };
  if (clave === null) return { fase: "sin_clave", error: errorClave };
  switch (carga.fase) {
    case "cargando":
      return { fase: "cargando", clave };
    case "error":
      return { fase: "error", clave, mensaje: carga.mensaje };
    case "lista":
      return { ...carga, clave };
  }
}

function aFiltroLista(filtro: Filtro): FiltroLista {
  return { estado: filtro.estado, categoria: filtro.categoria ?? undefined };
}

function listaRecibida(datos: ListaTickets): Carga {
  const recibidoEn = Date.now();
  return {
    fase: "lista",
    datos,
    actualizadoEn: recibidoEn,
    desfase: desfaseServidor(datos.ahora, recibidoEn),
    refrescando: false,
    fallo: null,
  };
}

function marcarRefrescando(carga: Carga): Carga {
  return carga.fase === "lista" ? { ...carga, refrescando: true } : carga;
}

function conEstado(carga: Carga, id: string, estado: EstadoId): Carga {
  if (carga.fase !== "lista") return carga;
  const tickets = carga.datos.tickets.map((t) => (t.id === id ? { ...t, estado } : t));
  return { ...carga, datos: { ...carga.datos, tickets } };
}

// Una lista que llega mientras un cambio de estado sigue en vuelo trae el estado viejo; se conserva el optimista.
function conOptimistas(datos: ListaTickets, optimistas: Map<string, EstadoId>): ListaTickets {
  if (optimistas.size === 0) return datos;
  const tickets = datos.tickets.map((t) => {
    const estado = optimistas.get(t.id);
    return estado === undefined || estado === t.estado ? t : { ...t, estado };
  });
  return { ...datos, tickets };
}

export function usePanel(avisar: Avisar): ControlesPanel {
  const clave = useValorGuardado("clavePanel");
  const [carga, setCarga] = useState<Carga>({ fase: "cargando" });
  const [errorClave, setErrorClave] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<Filtro>(FILTRO_INICIAL);
  const [version, setVersion] = useState(0);
  // Número de la última petición de lista: las respuestas de peticiones anteriores se descartan.
  const peticion = useRef(0);
  const optimistas = useRef(new Map<string, EstadoId>());

  const reiniciar = useCallback((error: string | null) => {
    peticion.current += 1;
    optimistas.current.clear();
    borrarValor("clavePanel");
    setCarga({ fase: "cargando" });
    setFiltro(FILTRO_INICIAL);
    setErrorClave(error);
  }, []);

  const cargar = useCallback(
    async (claveActual: string, filtroActual: Filtro): Promise<void> => {
      peticion.current += 1;
      const numero = peticion.current;
      const r = await listarTickets(claveActual, aFiltroLista(filtroActual));
      if (numero !== peticion.current) return;
      if (r.ok) {
        setCarga(listaRecibida(conOptimistas(r.datos, optimistas.current)));
        return;
      }
      if (r.error.status === 401) {
        reiniciar(MENSAJE_CLAVE_INCORRECTA);
        return;
      }
      const { mensaje } = r.error;
      setCarga((c) => (c.fase === "lista" ? { ...c, refrescando: false, fallo: mensaje } : { fase: "error", mensaje }));
    },
    [reiniciar],
  );

  const pedirRecarga = useCallback(() => {
    setCarga(marcarRefrescando);
    setVersion((v) => v + 1);
  }, []);

  // Única carga de la lista: al aparecer la clave, al cambiar el filtro y cada vez que alguien pide recargar.
  useEffect(() => {
    if (typeof clave !== "string") return;
    void cargar(clave, filtro);
  }, [clave, filtro, version, cargar]);

  useEffect(() => {
    if (typeof clave !== "string") return;
    const siVisible = () => {
      if (document.visibilityState === "visible") pedirRecarga();
    };
    const id = setInterval(siVisible, INTERVALO_POLLING_MS);
    document.addEventListener("visibilitychange", siVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", siVisible);
    };
  }, [clave, pedirRecarga]);

  const entrar = useCallback(async (claveNueva: string): Promise<void> => {
    const r = await listarTickets(claveNueva, aFiltroLista(FILTRO_INICIAL));
    if (!r.ok) {
      setErrorClave(r.error.mensaje);
      return;
    }
    setErrorClave(null);
    setFiltro(FILTRO_INICIAL);
    setCarga(listaRecibida(r.datos));
    guardarValor("clavePanel", claveNueva);
  }, []);

  const salir = useCallback(() => reiniciar(null), [reiniciar]);

  const reintentar = useCallback(() => {
    setCarga({ fase: "cargando" });
    setVersion((v) => v + 1);
  }, []);

  function cambiarFiltro(nuevo: Filtro): void {
    setCarga(marcarRefrescando);
    setFiltro(nuevo);
  }

  async function cambiarEstadoTicket(ticket: TicketPanel, nuevo: EstadoId, etiquetaNuevo: string): Promise<void> {
    if (typeof clave !== "string" || ticket.estado === nuevo) return;
    optimistas.current.set(ticket.id, nuevo);
    setCarga((c) => conEstado(c, ticket.id, nuevo));
    const r = await cambiarEstado(clave, ticket.id, nuevo);
    optimistas.current.delete(ticket.id);
    if (r.ok) {
      // Cualquier lista en vuelo trae el estado viejo: se descarta y se pide una fresca.
      peticion.current += 1;
      avisar("exito", `${ticket.folio} ahora está ${etiquetaNuevo.toLowerCase()}.`);
      pedirRecarga();
      return;
    }
    setCarga((c) => conEstado(c, ticket.id, ticket.estado));
    if (r.error.status === 401) {
      reiniciar(MENSAJE_CLAVE_INCORRECTA);
      return;
    }
    avisar("error", r.error.mensaje);
  }

  return {
    sesion: componerSesion(clave, carga, errorClave),
    filtro,
    entrar,
    salir,
    recargar: pedirRecarga,
    reintentar,
    cambiarFiltro,
    cambiarEstadoTicket,
  };
}
