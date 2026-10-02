// Barra fija del panel: logo, título, "Actualizado hace…", botón Actualizar con giro y Salir.
// Si un refresco falla, avisa debajo sin quitar la lista que ya se tenía.
import Link from "next/link";
import { tiempoRelativo } from "@/lib/formato";
import { Logo } from "@/components/Logo";
import { Boton } from "@/components/ui";
import { IconoActualizar } from "./Iconos";
import type { Sesion } from "./usePanel";
import { useUsuario } from "./useUsuario";

interface Props {
  sesion: Exclude<Sesion, { fase: "sin_clave" }>;
  ahoraMs: number;
  alActualizar: () => void;
  alSalir: () => void;
}

function antiguedad(actualizadoEn: number, ahoraMs: number): string {
  const segundos = Math.max(0, Math.round((ahoraMs - actualizadoEn) / 1000));
  return segundos < 60 ? `hace ${segundos} s` : tiempoRelativo(new Date(actualizadoEn), new Date(ahoraMs));
}

export function BarraSuperior({ sesion, ahoraMs, alActualizar, alSalir }: Props) {
  const lista = sesion.fase === "lista" ? sesion : null;
  const girando = sesion.fase === "cargando" || (lista !== null && lista.refrescando);
  // Nombre de quien entró con cuenta; con la clave compartida o si la consulta falla no se muestra nada.
  const usuario = useUsuario(sesion.fase === "iniciando" ? null : sesion.clave);

  return (
    <header className="sticky top-0 z-10 border-b border-borde bg-fondo/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="Ir al inicio" className="inline-flex shrink-0 rounded-chip">
          <Logo alto={30} />
        </Link>
        <h1 className="font-display text-base font-semibold sm:text-lg">Panel de incidencias</h1>

        {sesion.fase === "iniciando" ? null : (
          <div className="ml-auto flex items-center gap-2">
            {lista === null ? null : (
              <span className="text-sm text-texto-suave">Actualizado {antiguedad(lista.actualizadoEn, ahoraMs)}</span>
            )}
            <Boton
              variante="secundario"
              onClick={alActualizar}
              aria-label="Actualizar"
              aria-busy={girando}
              className="px-3 sm:px-4"
            >
              <IconoActualizar tamano={18} className={girando ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Actualizar</span>
            </Boton>
            {usuario === null ? null : (
              <span className="hidden max-w-40 truncate text-sm font-medium sm:inline-block" title={usuario.nombre}>
                {usuario.nombre}
              </span>
            )}
            <Boton variante="fantasma" onClick={alSalir} className="px-3">
              Salir
            </Boton>
          </div>
        )}
      </div>

      {lista !== null && lista.fallo !== null ? (
        <p role="status" className="border-t border-borde bg-superficie-2 px-4 py-2 text-center text-sm font-medium text-p-urgente">
          {lista.fallo} Los datos son de {antiguedad(lista.actualizadoEn, ahoraMs)}.
        </p>
      ) : null}
    </header>
  );
}
