// Tarjeta de un reporte: folio, prioridad, plazo, datos, descripción, miniatura y selector de estado.
import { useId, useState, type ChangeEvent } from "react";
import { urlFoto, type Catalogo, type EstadoId, type TicketPanel } from "@/lib/api";
import { textoPlazo, tiempoRelativo } from "@/lib/formato";
import { Pill, Tarjeta, Vencido, bordesPrioridad, tonoDePrioridad } from "@/components/ui";
import { etiquetaCategoria, etiquetaPrioridad, opcionesEstado } from "./etiquetas";
import { IconoChevron, IconoReloj } from "./Iconos";

const DESCRIPCION_CORTA = 240;

interface Props {
  ticket: TicketPanel;
  catalogo: Catalogo | null;
  ahora: Date;
  alVerFoto: (ticket: TicketPanel) => void;
  alCambiarEstado: (ticket: TicketPanel, nuevo: EstadoId, etiquetaNuevo: string) => void;
}

export function TarjetaTicket({ ticket, catalogo, ahora, alVerFoto, alCambiarEstado }: Props) {
  const idSelect = useId();
  const [expandida, setExpandida] = useState(false);
  const tono = tonoDePrioridad(ticket.prioridad);
  const opciones = opcionesEstado(catalogo);
  const larga = ticket.descripcion.length > DESCRIPCION_CORTA;
  // Un reporte resuelto ya no tiene plazo que correr; se muestra cuándo se cerró.
  const plazo =
    ticket.estado === "resuelto"
      ? `resuelto ${tiempoRelativo(new Date(ticket.actualizado_en), ahora)}`
      : textoPlazo(ticket.vence_en, ahora, ticket.vencido);
  const meta = [ticket.sucursal, ticket.reportante, tiempoRelativo(new Date(ticket.creado_en), ahora)]
    .filter((parte) => parte !== "")
    .join(" · ");

  function alElegir(e: ChangeEvent<HTMLSelectElement>) {
    const opcion = opciones.find((o) => o.id === e.target.value);
    if (opcion) alCambiarEstado(ticket, opcion.id, opcion.label);
  }

  return (
    <Tarjeta className={`flex w-full flex-col gap-3 border-l-[3px] p-4 sm:p-5 ${bordesPrioridad[tono]}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-sm font-semibold">{ticket.folio}</span>
        <Pill tono={tono}>{etiquetaPrioridad(catalogo, ticket.prioridad)}</Pill>
        {ticket.vencido ? <Vencido /> : null}
      </div>

      <p
        className={`flex items-center gap-1.5 text-sm ${ticket.vencido ? "font-semibold text-p-urgente" : "text-texto-suave"}`}
      >
        <IconoReloj tamano={16} className="shrink-0" />
        <span>{plazo}</span>
      </p>

      <p className="text-sm text-texto-suave">{meta}</p>

      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className={`whitespace-pre-line text-[15px] leading-relaxed ${larga && !expandida ? "line-clamp-4" : ""}`}>
            {ticket.descripcion}
          </p>
          {larga ? (
            <button
              type="button"
              onClick={() => setExpandida((v) => !v)}
              className="mt-1 text-sm font-semibold text-acento-tinta hover:underline"
            >
              {expandida ? "Ver menos" : "Ver más"}
            </button>
          ) : null}
        </div>
        {ticket.tiene_foto ? (
          <button
            type="button"
            onClick={() => alVerFoto(ticket)}
            aria-label={`Ver foto del reporte ${ticket.folio}`}
            className="group shrink-0 overflow-hidden rounded-chip border border-borde bg-superficie-2"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- la foto viene de la API por el rewrite con caché privada; el optimizador de Next la volvería a pedir y guardar en el servidor. */}
            <img
              src={urlFoto(ticket.id)}
              alt=""
              width={72}
              height={72}
              loading="lazy"
              className="h-[72px] w-[72px] object-cover transition-transform duration-200 group-hover:scale-105"
            />
          </button>
        ) : null}
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-borde pt-3">
        <span className="text-xs text-texto-suave">
          {etiquetaCategoria(catalogo, ticket.categoria)} · {ticket.responsable}
        </span>
        <div className="relative">
          <label htmlFor={idSelect} className="sr-only">
            Cambiar estado de {ticket.folio}
          </label>
          <select
            id={idSelect}
            value={ticket.estado}
            onChange={alElegir}
            className="min-h-10 appearance-none rounded-chip border border-borde bg-superficie-2 pl-3 pr-9 text-sm font-semibold text-texto transition-[border-color] duration-150 hover:border-texto-suave"
          >
            {opciones.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
          <IconoChevron
            tamano={16}
            className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-texto-suave"
          />
        </div>
      </div>
    </Tarjeta>
  );
}
