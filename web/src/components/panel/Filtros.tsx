// Pestañas de estado con conteos del servidor y fila de categorías con scroll horizontal.
import type { Categoria, Conteos } from "@/lib/api";
import { Chip } from "@/components/ui";
import { ETIQUETAS_PESTANA, PESTANAS } from "./etiquetas";
import type { Filtro } from "./usePanel";

interface Props {
  filtro: Filtro;
  conteos: Conteos | null;
  categorias: Categoria[];
  alCambiar: (filtro: Filtro) => void;
}

export function Filtros({ filtro, conteos, categorias, alCambiar }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
        {PESTANAS.map((estado) => (
          <Chip
            key={estado}
            seleccionado={filtro.estado === estado}
            onClick={() => alCambiar({ ...filtro, estado })}
          >
            {ETIQUETAS_PESTANA[estado]}
            {conteos === null ? null : <span className="text-texto-suave">· {conteos[estado]}</span>}
          </Chip>
        ))}
      </div>

      <div
        role="group"
        aria-label="Filtrar por categoría"
        className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        <Chip
          seleccionado={filtro.categoria === null}
          onClick={() => alCambiar({ ...filtro, categoria: null })}
          className="shrink-0 snap-start"
        >
          Todas
        </Chip>
        {categorias.map((c) => (
          <Chip
            key={c.id}
            seleccionado={filtro.categoria === c.id}
            onClick={() => alCambiar({ ...filtro, categoria: c.id })}
            className="shrink-0 snap-start whitespace-nowrap"
          >
            {c.label}
          </Chip>
        ))}
      </div>
    </div>
  );
}
