// Cuatro tarjetas grises con pulso para la primera carga; después la lista se conserva y no parpadea.
import { Tarjeta } from "@/components/ui";

function Bloque({ className }: { className: string }) {
  return <div className={`rounded bg-superficie-2 ${className}`} />;
}

export function Skeleton() {
  return (
    <div role="status" aria-label="Cargando reportes" className="grid gap-3 md:grid-cols-2">
      {[0, 1, 2, 3].map((n) => (
        <Tarjeta key={n} className="animate-pulse border-l-[3px] border-l-borde p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <Bloque className="h-5 w-20" />
            <Bloque className="h-5 w-16 rounded-full" />
          </div>
          <Bloque className="mt-3 h-4 w-36" />
          <Bloque className="mt-2 h-4 w-52" />
          <Bloque className="mt-4 h-4 w-full" />
          <Bloque className="mt-2 h-4 w-5/6" />
          <div className="mt-4 flex items-center justify-between border-t border-borde pt-3">
            <Bloque className="h-3 w-40" />
            <Bloque className="h-10 w-32 rounded-chip" />
          </div>
        </Tarjeta>
      ))}
    </div>
  );
}
