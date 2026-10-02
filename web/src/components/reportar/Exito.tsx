// Pantalla de éxito: check naranja, folio gigante, quién lo atenderá y las dos salidas.
import type { TicketCreado } from "@/lib/api";
import { Boton, Enlace } from "@/components/ui";
import { IconoCheckGrande } from "./Iconos";

type Props = {
  creado: TicketCreado;
  alReportarOtro: () => void;
};

export function Exito({ creado, alReportarOtro }: Props) {
  return (
    <section aria-labelledby="exito-titulo" className="flex flex-col items-center py-10 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-acento-suave text-acento">
        <IconoCheckGrande />
      </span>
      <h1 id="exito-titulo" className="mt-6 text-2xl font-semibold">
        Tu reporte quedó registrado
      </h1>
      <p className="mt-8 text-xs font-semibold tracking-wide text-texto-suave uppercase">Folio</p>
      <p className="font-display text-6xl font-extrabold tracking-tighter max-[380px]:text-5xl">{creado.folio}</p>
      <p className="mt-8 text-lg">
        Lo verá: <strong className="font-semibold">{creado.responsable}</strong>
      </p>
      <p className="mt-1 text-texto-suave">Guarda este folio para dar seguimiento.</p>
      <div className="mt-10 flex w-full max-w-sm flex-col gap-3">
        <Boton onClick={alReportarOtro} autoFocus>
          Reportar otro problema
        </Boton>
        <Enlace href="/" variante="fantasma">
          Volver al inicio
        </Enlace>
      </div>
    </section>
  );
}
