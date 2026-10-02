// Sección de categorías: el encabezado ocupa la primera celda de la rejilla y las cinco tarjetas
// completan las filas, así nunca queda una tarjeta huérfana.
import type { Categoria } from "@/lib/api";
import { Tarjeta } from "@/components/ui";
import { IconoCategoria } from "./Iconos";
import { Encabezado, Seccion } from "./Seccion";

export function Categorias({ categorias }: { categorias: Categoria[] }) {
  return (
    <Seccion>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Encabezado
          etiqueta="Categorías"
          titulo="Cada reporte sabe a dónde ir"
          entrada="Al elegir la categoría, el reporte llega directo a quien lo resuelve. Sin reenvíos ni adivinar a quién avisar."
          className="pb-6 md:pr-8"
        />
        {categorias.map((categoria) => (
          <Tarjeta key={categoria.id} className="flex flex-col p-6">
            <span className="inline-flex size-12 items-center justify-center rounded-chip bg-acento-suave text-acento-tinta">
              <IconoCategoria icono={categoria.icono} />
            </span>
            <h3 className="mt-8 text-xl font-semibold text-texto">{categoria.label}</h3>
            <p className="mt-2 text-[15px] text-texto-suave">
              Lo atiende: <span className="font-medium text-texto">{categoria.responsable}</span>
            </p>
          </Tarjeta>
        ))}
      </div>
    </Seccion>
  );
}
