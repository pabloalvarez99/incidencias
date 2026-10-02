// Foto grande en un <dialog> nativo: se cierra con Esc, tocando el fondo o con el botón Cerrar.
import { useEffect, useRef } from "react";
import { urlFoto, type TicketPanel } from "@/lib/api";
import { Boton } from "@/components/ui";
import { IconoCerrar } from "./Iconos";

interface Props {
  ticket: TicketPanel | null;
  alCerrar: () => void;
}

export function Lightbox({ ticket, alCerrar }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogo = ref.current;
    if (ticket !== null && dialogo !== null && !dialogo.open) dialogo.showModal();
  }, [ticket]);

  const cerrar = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      onClose={alCerrar}
      onClick={(e) => {
        if (e.target === e.currentTarget) cerrar();
      }}
      aria-label={ticket === null ? undefined : `Foto del reporte ${ticket.folio}`}
      className="m-auto max-h-[94dvh] max-w-[96vw] rounded-tarjeta border border-borde bg-superficie p-0 text-texto shadow-2xl backdrop:bg-carbon/80 backdrop:backdrop-blur-sm"
    >
      {ticket === null ? null : (
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-borde px-4 py-2">
            <p className="font-mono text-sm font-semibold">{ticket.folio}</p>
            <Boton variante="fantasma" onClick={cerrar} className="px-3">
              <IconoCerrar tamano={18} />
              Cerrar
            </Boton>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- la foto viene de la API por el rewrite con caché privada; el optimizador de Next la volvería a pedir y guardar en el servidor. */}
          <img
            src={urlFoto(ticket.id)}
            alt={`Foto del reporte ${ticket.folio}`}
            className="max-h-[80dvh] max-w-full object-contain"
          />
        </div>
      )}
    </dialog>
  );
}
