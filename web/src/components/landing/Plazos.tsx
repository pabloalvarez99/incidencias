// Sección de prioridades: las cuatro con su pill, su plazo y el borde del color que usa el panel.
import type { Prioridad } from "@/lib/api";
import { bordesPrioridad, Pill, Tarjeta, tonoDePrioridad, Vencido } from "@/components/ui";
import { Encabezado, Seccion } from "./Seccion";

export function Plazos({ prioridades }: { prioridades: Prioridad[] }) {
  return (
    <Seccion>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end">
        <Encabezado
          etiqueta="Prioridades"
          titulo="Plazos claros desde el primer minuto"
          entrada="Cada reporte nace con un plazo según su urgencia. Si se pasa, el panel lo marca y nadie lo pierde de vista."
        />
        <p className="flex flex-wrap items-center gap-3 text-[15px] text-texto-suave lg:justify-end">
          Así se ve un reporte fuera de plazo en el panel: <Vencido />
        </p>
      </div>
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {prioridades.map((prioridad) => {
          const tono = tonoDePrioridad(prioridad.id);
          return (
            <li key={prioridad.id}>
              <Tarjeta className={`h-full border-l-[3px] p-6 ${bordesPrioridad[tono]}`}>
                <Pill tono={tono}>{prioridad.label}</Pill>
                <p className="mt-6 text-xs font-medium uppercase tracking-wide text-texto-suave">Plazo de atención</p>
                <p className="mt-1 font-display text-2xl leading-tight font-semibold tracking-tight text-texto">
                  {prioridad.descripcion}
                </p>
              </Tarjeta>
            </li>
          );
        })}
      </ul>
    </Seccion>
  );
}
