// Paso 1: elegir la categoría con chips grandes e icono. Sin catálogo todavía, pinta esqueletos.
import type { Categoria } from "@/lib/api";
import { Chip } from "@/components/ui";
import { IconoCategoria } from "./Iconos";
import { idsDeCampo } from "./modelo";
import { Paso } from "./Paso";

type Props = {
  categorias: Categoria[] | null;
  valor: string | null;
  alCambiar: (categoria: string) => void;
  error?: string;
};

const rejilla = "grid grid-cols-1 gap-2 min-[420px]:grid-cols-2";

export function PasoCategoria({ categorias, valor, alCambiar, error }: Props) {
  const ids = idsDeCampo("categoria");
  return (
    <Paso numero={1} campo="categoria" titulo="Categoría" pista="¿De qué se trata?" completo={valor !== null} error={error}>
      {categorias === null ? (
        <Esqueleto cantidad={5} />
      ) : (
        <div role="group" aria-labelledby={ids.titulo} aria-describedby={error ? ids.error : undefined} className={rejilla}>
          {categorias.map((categoria) => (
            <Chip
              key={categoria.id}
              seleccionado={valor === categoria.id}
              onClick={() => alCambiar(categoria.id)}
              className="w-full py-2"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-superficie-2">
                <IconoCategoria icono={categoria.icono} />
              </span>
              <span className="leading-tight">{categoria.label}</span>
            </Chip>
          ))}
        </div>
      )}
    </Paso>
  );
}

export function Esqueleto({ cantidad, alto = "h-14" }: { cantidad: number; alto?: string }) {
  return (
    <div className={rejilla} aria-busy="true">
      <span className="sr-only">Cargando opciones…</span>
      {Array.from({ length: cantidad }, (_, i) => (
        <div key={i} className={`${alto} animate-pulse rounded-chip bg-superficie-2`} />
      ))}
    </div>
  );
}
