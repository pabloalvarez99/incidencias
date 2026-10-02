// Héroe sobre carbón: la promesa principal, los dos accesos y la escena visual con halo
// naranja y retícula detrás. Cierra con tres datos sobrios en una fila.
import Link from "next/link";
import type { ReactNode } from "react";
import { HeroVisual } from "@/components/hero";
import { Enlace } from "@/components/ui";
import { IconoEdificio, IconoFlecha, IconoFolio, IconoReloj } from "./Iconos";
import { Contenedor } from "./Seccion";

const RETICULA = {
  backgroundImage:
    "linear-gradient(to right, rgba(245, 243, 239, 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(245, 243, 239, 0.07) 1px, transparent 1px)",
  backgroundSize: "28px 28px",
  maskImage: "radial-gradient(closest-side, #000 55%, transparent 100%)",
} as const;

const HALO = {
  backgroundImage:
    "radial-gradient(circle at 50% 50%, rgba(254, 117, 0, 0.22), rgba(254, 117, 0, 0.06) 40%, transparent 68%)",
} as const;

function EnlaceContorno({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-chip border border-pizarra px-5 text-[15px] font-semibold text-marfil transition-[border-color,background-color,transform] duration-150 hover:border-pizarra-claro hover:bg-grafito active:scale-[0.98]"
    >
      {children}
    </Link>
  );
}

export function Hero({ totalSucursales }: { totalSucursales: number }) {
  const datos = [
    {
      Icono: IconoEdificio,
      texto: `${totalSucursales} ${totalSucursales === 1 ? "sucursal conectada" : "sucursales conectadas"}`,
    },
    { Icono: IconoFolio, texto: "Folio en segundos" },
    { Icono: IconoReloj, texto: "Plazos por urgencia" },
  ];

  return (
    <section className="overflow-hidden bg-carbon text-marfil">
      <Contenedor className="pt-28 pb-16 md:pt-40 md:pb-20">
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-acento">
              MCH+ Mining Xperience · Incidencias
            </p>
            <h1 className="mt-5 text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.02] font-bold tracking-[-0.03em] text-marfil">
              Reporta un problema en menos de un minuto.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-humo md:text-xl">
              Desde cualquier sucursal y con tu celular. Tu reporte llega con folio, plazo y responsable, y
              nadie tiene que perseguirlo por WhatsApp.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Enlace href="/reportar">
                Reportar un problema
                <IconoFlecha className="size-[18px]" />
              </Enlace>
              <EnlaceContorno href="/panel">Ver el panel</EnlaceContorno>
            </div>
          </div>

          <div className="relative mx-auto flex w-full max-w-[520px] justify-center lg:mx-0 lg:ml-auto">
            <div aria-hidden="true" className="absolute -inset-10 sm:-inset-16" style={RETICULA} />
            <div aria-hidden="true" className="absolute -inset-16 sm:-inset-24" style={HALO} />
            <HeroVisual className="w-full max-w-[520px]" />
          </div>
        </div>

        <ul className="mt-16 grid gap-px overflow-hidden rounded-tarjeta border border-grafito-2 bg-grafito-2 sm:grid-cols-3 md:mt-24">
          {datos.map(({ Icono, texto }) => (
            <li key={texto} className="flex items-center gap-3 bg-carbon px-5 py-4">
              <Icono className="shrink-0 text-acento" />
              <span className="text-[15px] font-medium text-humo">{texto}</span>
            </li>
          ))}
        </ul>
      </Contenedor>
    </section>
  );
}
