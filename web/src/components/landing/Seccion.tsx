// Estructura común de la landing: contenedor centrado, sección de contenido con aire vertical
// y encabezado con etiqueta, título y entrada.
import type { ReactNode } from "react";

export function Contenedor({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>;
}

type PropsSeccion = { id?: string; className?: string; children: ReactNode };

export function Seccion({ id, className = "", children }: PropsSeccion) {
  return (
    <section id={id} className={`scroll-mt-20 border-t border-borde bg-fondo py-20 md:py-28 ${className}`}>
      <Contenedor>{children}</Contenedor>
    </section>
  );
}

type PropsEncabezado = { etiqueta: string; titulo: string; entrada: string; className?: string };

export function Encabezado({ etiqueta, titulo, entrada, className = "" }: PropsEncabezado) {
  return (
    <div className={`max-w-2xl ${className}`}>
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-acento-tinta">{etiqueta}</p>
      <h2 className="mt-3 text-[2rem] leading-[1.1] font-bold text-texto sm:text-[2.5rem] md:text-[2.75rem]">
        {titulo}
      </h2>
      <p className="mt-4 text-lg leading-relaxed text-texto-suave">{entrada}</p>
    </div>
  );
}
