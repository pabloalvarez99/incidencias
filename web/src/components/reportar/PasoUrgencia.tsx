// Paso 2: elegir qué tan urgente es. Cada chip muestra el plazo y lleva en el borde izquierdo el
// color de la prioridad, el mismo que usan las tarjetas del panel.
import type { Prioridad } from "@/lib/api";
import { Chip, bordesPrioridad, tonoDePrioridad } from "@/components/ui";
import { idsDeCampo } from "./modelo";
import { Paso } from "./Paso";
import { Esqueleto } from "./PasoCategoria";

type Props = {
  prioridades: Prioridad[] | null;
  valor: string | null;
  alCambiar: (prioridad: string) => void;
  error?: string;
};

export function PasoUrgencia({ prioridades, valor, alCambiar, error }: Props) {
  const ids = idsDeCampo("prioridad");
  return (
    <Paso
      numero={2}
      campo="prioridad"
      titulo="Urgencia"
      pista="¿Qué tan pronto hay que atenderlo?"
      completo={valor !== null}
      error={error}
    >
      {prioridades === null ? (
        <Esqueleto cantidad={4} alto="h-16" />
      ) : (
        <div
          role="group"
          aria-labelledby={ids.titulo}
          aria-describedby={error ? ids.error : undefined}
          className="grid grid-cols-2 gap-2"
        >
          {prioridades.map((prioridad) => (
            <Chip
              key={prioridad.id}
              seleccionado={valor === prioridad.id}
              onClick={() => alCambiar(prioridad.id)}
              className={`w-full border-l-4 py-2.5 ${bordesPrioridad[tonoDePrioridad(prioridad.id)]}`}
            >
              <span className="flex min-w-0 flex-col">
                <span className="font-semibold">{prioridad.label}</span>
                <span className="text-sm font-normal text-texto-suave">{prioridad.descripcion}</span>
              </span>
            </Chip>
          ))}
        </div>
      )}
    </Paso>
  );
}
