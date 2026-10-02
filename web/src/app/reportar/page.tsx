// Ruta /reportar: cabecera compacta con el logo y el formulario de reporte, que corre en el cliente.
import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { FormularioReporte } from "@/components/reportar/FormularioReporte";

export const metadata: Metadata = { title: "Reportar un problema" };

export default function PaginaReportar() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-borde bg-superficie">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-4 py-3 md:px-6">
          <Link href="/" aria-label="MCH+ Mining Xperience, ir al inicio" className="inline-flex rounded-chip">
            <Logo alto={32} />
          </Link>
          <span className="text-sm font-medium text-texto-suave">Incidencias</span>
        </div>
      </header>
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-6 pb-10 md:px-6">
        <FormularioReporte />
      </main>
    </div>
  );
}
