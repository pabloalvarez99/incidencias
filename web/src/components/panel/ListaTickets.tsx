// Rejilla de tarjetas en el orden exacto que mandó el servidor (vencidos, prioridad, antigüedad).
import type { Catalogo, EstadoId, TicketPanel } from "@/lib/api";
import { TarjetaTicket } from "./TarjetaTicket";

interface Props {
  tickets: TicketPanel[];
  catalogo: Catalogo | null;
  ahora: Date;
  alVerFoto: (ticket: TicketPanel) => void;
  alCambiarEstado: (ticket: TicketPanel, nuevo: EstadoId, etiquetaNuevo: string) => void;
}

export function ListaTickets({ tickets, catalogo, ahora, alVerFoto, alCambiarEstado }: Props) {
  return (
    <ul aria-label="Reportes" className="grid gap-3 md:grid-cols-2">
      {tickets.map((t) => (
        <li key={t.id} className="flex">
          <TarjetaTicket
            ticket={t}
            catalogo={catalogo}
            ahora={ahora}
            alVerFoto={alVerFoto}
            alCambiarEstado={alCambiarEstado}
          />
        </li>
      ))}
    </ul>
  );
}
