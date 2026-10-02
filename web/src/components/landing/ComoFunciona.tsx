// Sección "Cómo funciona": los tres pasos para reportar, numerados y con una línea cada uno.
import { Tarjeta } from "@/components/ui";
import { IconoCuadricula, IconoEnviar, IconoReloj } from "./Iconos";
import { Encabezado, Seccion } from "./Seccion";

const PASOS = [
  {
    numero: "01",
    Icono: IconoCuadricula,
    titulo: "Elige qué pasó",
    texto: "Toca la categoría que describe el problema. Con eso el reporte ya sabe quién lo atiende.",
  },
  {
    numero: "02",
    Icono: IconoReloj,
    titulo: "Dinos qué tan urgente es",
    texto: "Marca la prioridad y el plazo se asigna solo. No tienes que calcular nada.",
  },
  {
    numero: "03",
    Icono: IconoEnviar,
    titulo: "Envía y recibe tu folio",
    texto: "Agrega una descripción corta, una foto si hace falta, y envía. El responsable lo ve en el panel.",
  },
] as const;

export function ComoFunciona() {
  return (
    <Seccion id="como-funciona">
      <Encabezado
        etiqueta="Tres pasos"
        titulo="Cómo funciona"
        entrada="Pensado para hacerse desde el celular, en el pasillo o en el taller, sin buscar a nadie."
      />
      <ol className="mt-12 grid gap-4 md:grid-cols-3">
        {PASOS.map(({ numero, Icono, titulo, texto }) => (
          <li key={numero}>
            <Tarjeta className="flex h-full flex-col p-6 md:p-7">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold tracking-[0.18em] text-acento-tinta">{numero}</span>
                <span className="inline-flex size-12 items-center justify-center rounded-chip bg-acento-suave text-acento-tinta">
                  <Icono />
                </span>
              </div>
              <h3 className="mt-8 text-xl font-semibold text-texto">{titulo}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-texto-suave">{texto}</p>
            </Tarjeta>
          </li>
        ))}
      </ol>
    </Seccion>
  );
}
