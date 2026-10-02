// Lo que se ve cuando no hay tarjetas: lista vacía según el filtro, o la primera carga fallida.
import { Boton, Tarjeta } from "@/components/ui";
import { IconoAlerta, IconoBandeja } from "./Iconos";

export function Vacio({ mensaje }: { mensaje: string }) {
  return (
    <Tarjeta className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-acento-suave text-acento-tinta">
        <IconoBandeja tamano={22} />
      </span>
      <p className="font-display text-lg font-semibold">{mensaje}</p>
    </Tarjeta>
  );
}

export function ErrorCarga({ mensaje, alReintentar }: { mensaje: string; alReintentar: () => void }) {
  return (
    <div role="alert">
      <Tarjeta className="flex flex-col items-center gap-3 px-6 py-14 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-superficie-2 text-p-urgente">
          <IconoAlerta tamano={22} />
        </span>
        <p className="font-display text-lg font-semibold">No pudimos cargar los reportes.</p>
        <p className="max-w-sm text-sm text-texto-suave">{mensaje}</p>
        <Boton variante="secundario" onClick={alReintentar} className="mt-2">
          Reintentar
        </Boton>
      </Tarjeta>
    </div>
  );
}
