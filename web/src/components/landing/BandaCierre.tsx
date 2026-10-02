// Banda de cierre sobre carbón: una pregunta directa y el botón para reportar.
import { Enlace } from "@/components/ui";
import { IconoFlecha } from "./Iconos";
import { Contenedor } from "./Seccion";

export function BandaCierre() {
  return (
    <section className="bg-carbon text-marfil">
      <Contenedor className="flex flex-col gap-8 py-20 md:flex-row md:items-center md:justify-between md:py-28">
        <div>
          <h2 className="text-[clamp(2rem,5vw,3.25rem)] leading-[1.05] font-bold tracking-[-0.03em] text-marfil">
            ¿Pasó algo en tu sucursal?
          </h2>
          <p className="mt-4 max-w-lg text-lg text-humo">
            Repórtalo desde tu celular. En menos de un minuto tiene folio, plazo y responsable.
          </p>
        </div>
        <Enlace href="/reportar" className="shrink-0 px-7">
          Reportar ahora
          <IconoFlecha className="size-[18px]" />
        </Enlace>
      </Contenedor>
    </section>
  );
}
