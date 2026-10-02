// Aviso flotante para errores que no pertenecen a un campo. La región aria-live existe siempre,
// aun vacía, para que los lectores de pantalla anuncien el mensaje en cuanto aparece.
import { useEffect, useEffectEvent } from "react";
import { IconoCerrar } from "./Iconos";

const DURACION_MS = 7000;

type Props = {
  mensaje: string | null;
  alCerrar: () => void;
};

export function Toast({ mensaje, alCerrar }: Props) {
  const cerrar = useEffectEvent(alCerrar);
  useEffect(() => {
    if (mensaje === null) return;
    const temporizador = setTimeout(() => cerrar(), DURACION_MS);
    return () => clearTimeout(temporizador);
  }, [mensaje]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex justify-center md:right-6 md:bottom-6 md:left-auto"
    >
      {mensaje === null ? null : (
        <div className="pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-tarjeta bg-carbon px-4 py-3 text-marfil shadow-lg">
          <p className="flex-1 pt-2 text-sm font-medium">{mensaje}</p>
          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar aviso"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-chip text-humo transition-colors duration-150 hover:text-marfil"
          >
            <IconoCerrar tamano={20} />
          </button>
        </div>
      )}
    </div>
  );
}
