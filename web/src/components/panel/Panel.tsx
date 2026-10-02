"use client";
// Raíz del panel de encargados: compone sesión, catálogo, reloj y avisos, y decide qué pantalla pintar.
import { useMemo, useState } from "react";
import type { Catalogo, TicketPanel } from "@/lib/api";
import { BarraSuperior } from "./BarraSuperior";
import { ClavePanel } from "./ClavePanel";
import { ErrorCarga, Vacio } from "./EstadosVacios";
import { Filtros } from "./Filtros";
import { Lightbox } from "./Lightbox";
import { ListaTickets } from "./ListaTickets";
import { Skeleton } from "./Skeleton";
import { Toasts, useToasts } from "./Toasts";
import { etiquetaCategoria, mensajeVacio } from "./etiquetas";
import { useAhoraMs } from "./useAhora";
import { useCatalogo } from "./useCatalogo";
import { usePanel, type ControlesPanel, type Sesion } from "./usePanel";

interface PropsContenido {
  sesion: Exclude<Sesion, { fase: "sin_clave" }>;
  panel: ControlesPanel;
  catalogo: Catalogo | null;
  ahora: Date;
  alVerFoto: (ticket: TicketPanel) => void;
}

function Contenido({ sesion, panel, catalogo, ahora, alVerFoto }: PropsContenido) {
  switch (sesion.fase) {
    case "iniciando":
    case "cargando":
      return <Skeleton />;
    case "error":
      return <ErrorCarga mensaje={sesion.mensaje} alReintentar={panel.reintentar} />;
    case "lista": {
      const { filtro } = panel;
      if (sesion.datos.tickets.length === 0) {
        const categoria = filtro.categoria === null ? null : etiquetaCategoria(catalogo, filtro.categoria);
        return <Vacio mensaje={mensajeVacio(filtro.estado, categoria)} />;
      }
      return (
        <ListaTickets
          tickets={sesion.datos.tickets}
          catalogo={catalogo}
          ahora={ahora}
          alVerFoto={alVerFoto}
          alCambiarEstado={panel.cambiarEstadoTicket}
        />
      );
    }
  }
}

export function Panel() {
  const { toasts, avisar } = useToasts();
  const panel = usePanel(avisar);
  const catalogo = useCatalogo();
  const ahoraMs = useAhoraMs();
  const [foto, setFoto] = useState<TicketPanel | null>(null);
  const { sesion } = panel;
  const desfase = sesion.fase === "lista" ? sesion.desfase : 0;
  const ahora = useMemo(() => new Date(ahoraMs + desfase), [ahoraMs, desfase]);

  if (sesion.fase === "sin_clave") {
    return <ClavePanel error={sesion.error} alEntrar={panel.entrar} />;
  }

  return (
    <div className="flex flex-1 flex-col">
      <BarraSuperior sesion={sesion} ahoraMs={ahoraMs} alActualizar={panel.recargar} alSalir={panel.salir} />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 pt-5 pb-28 sm:px-6">
        <Filtros
          filtro={panel.filtro}
          conteos={sesion.fase === "lista" ? sesion.datos.conteos : null}
          categorias={catalogo?.categorias ?? []}
          alCambiar={panel.cambiarFiltro}
        />
        <Contenido sesion={sesion} panel={panel} catalogo={catalogo} ahora={ahora} alVerFoto={setFoto} />
      </main>
      <Lightbox ticket={foto} alCerrar={() => setFoto(null)} />
      <Toasts toasts={toasts} />
    </div>
  );
}
