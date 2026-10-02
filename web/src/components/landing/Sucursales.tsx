// Sección de sucursales: una tarjeta por sede (la matriz lleva su marca) y una franja que recuerda
// que todas reportan al mismo panel, con los estados por los que pasa cada reporte.
import type { EstadoCatalogo } from "@/lib/api";
import { Pill, Tarjeta } from "@/components/ui";
import { IconoPin, IconoTablero } from "./Iconos";
import { Encabezado, Seccion } from "./Seccion";

const MATRIZ = "Guadalajara";

type Props = { sucursales: string[]; estados: EstadoCatalogo[] };

export function Sucursales({ sucursales, estados }: Props) {
  return (
    <Seccion>
      <Encabezado
        etiqueta="Sedes"
        titulo="Tres sucursales, un solo tablero"
        entrada="Desde donde sea que reportes, todo cae en el mismo panel con su sucursal marcada. Los encargados ven las tres de un vistazo."
      />
      <ul className="mt-12 grid gap-4 md:grid-cols-3">
        {sucursales.map((nombre) => {
          const esMatriz = nombre === MATRIZ;
          return (
            <li key={nombre}>
              <Tarjeta className="flex h-full items-start justify-between gap-4 p-6">
                <div>
                  <IconoPin className="text-texto-suave" />
                  <h3 className="mt-6 text-2xl font-semibold text-texto">{nombre}</h3>
                </div>
                {esMatriz ? (
                  <span className="inline-flex items-center rounded-full bg-acento-suave px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-acento-tinta">
                    Matriz
                  </span>
                ) : null}
              </Tarjeta>
            </li>
          );
        })}
      </ul>
      <Tarjeta className="mt-4 flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          <IconoTablero className="mt-0.5 shrink-0 text-acento-tinta" />
          <div>
            <h3 className="text-lg font-semibold text-texto">Un solo panel para las tres</h3>
            <p className="mt-1 text-[15px] text-texto-suave">
              Cada reporte pasa por estos estados y los encargados lo mueven desde el panel.
            </p>
          </div>
        </div>
        <ul className="flex flex-wrap gap-2 md:shrink-0">
          {estados.map((estado) => (
            <li key={estado.id}>
              <Pill tono="neutro">{estado.label}</Pill>
            </li>
          ))}
        </ul>
      </Tarjeta>
    </Seccion>
  );
}
