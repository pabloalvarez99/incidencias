// Cascarón de cada paso del formulario: número (o check si ya está completo), título que es
// <label> cuando el paso tiene un solo control, pista y el mensaje de error asociado por id.
import type { ReactNode } from "react";
import { IconoCheck } from "@/components/ui";
import { type Campo, idsDeCampo } from "./modelo";

type Props = {
  numero: number;
  campo: Campo;
  titulo: string;
  pista?: string;
  opcional?: boolean;
  conControl?: boolean;
  completo: boolean;
  error?: string;
  children: ReactNode;
};

export function Paso({ numero, campo, titulo, pista, opcional = false, conControl = false, completo, error, children }: Props) {
  const ids = idsDeCampo(campo);
  const texto = opcional ? (
    <>
      {titulo} <span className="font-normal text-texto-suave">(opcional)</span>
    </>
  ) : (
    titulo
  );
  return (
    <section id={ids.seccion} aria-labelledby={ids.titulo}>
      <div className="mb-3 flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold transition-colors duration-200 ${
            completo ? "bg-acento text-acento-texto" : "bg-texto text-fondo"
          }`}
        >
          {completo ? <IconoCheck /> : numero}
        </span>
        <div className="min-w-0">
          <h2 id={ids.titulo} className="text-lg font-semibold leading-7">
            {conControl ? <label htmlFor={ids.control}>{texto}</label> : texto}
          </h2>
          {pista ? <p className="text-sm text-texto-suave">{pista}</p> : null}
        </div>
      </div>
      {children}
      {error ? (
        <p id={ids.error} role="alert" className="mt-2 text-sm font-medium text-p-urgente">
          {error}
        </p>
      ) : null}
    </section>
  );
}
