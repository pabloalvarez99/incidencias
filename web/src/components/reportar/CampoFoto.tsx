// Paso 5: foto opcional. Dos accesos (cámara y galería), vista previa con su peso y botón para
// quitarla. La foto se encoge en el navegador con comprimirImagen antes de entrar al borrador.
import { type ChangeEvent, type ReactNode, useRef } from "react";
import { Boton } from "@/components/ui";
import { comprimirImagen } from "@/lib/foto";
import { IconoCamara, IconoCerrar, IconoGaleria } from "./Iconos";
import { type EstadoFoto, idsDeCampo } from "./modelo";
import { Paso } from "./Paso";

type Props = {
  foto: EstadoFoto;
  alCambiar: (foto: EstadoFoto) => void;
  alFallar: (mensaje: string) => void;
  error?: string;
};

export function CampoFoto({ foto, alCambiar, alFallar, error }: Props) {
  const ids = idsDeCampo("foto");
  // Cada elección o "quitar" abre un turno nuevo; una compresión de un turno viejo se descarta.
  const turno = useRef(0);

  async function elegir(evento: ChangeEvent<HTMLInputElement>) {
    const archivo = evento.currentTarget.files?.[0];
    // Sin esto, volver a elegir el mismo archivo no dispara change.
    evento.currentTarget.value = "";
    if (archivo === undefined) return;
    const mio = ++turno.current;
    alCambiar({ estado: "preparando" });
    const resultado = await comprimirImagen(archivo);
    if (mio !== turno.current) return;
    if (resultado.ok) {
      alCambiar({ estado: "lista", dataUrl: resultado.dataUrl, bytes: resultado.bytes });
    } else {
      alCambiar({ estado: "sin_foto" });
      alFallar(resultado.mensaje);
    }
  }

  function quitar() {
    turno.current += 1;
    alCambiar({ estado: "sin_foto" });
  }

  return (
    <Paso
      numero={5}
      campo="foto"
      titulo="Foto"
      pista="Una imagen ayuda a entender el problema."
      opcional
      completo={foto.estado === "lista"}
      error={error}
    >
      {foto.estado === "lista" ? (
        <figure className="overflow-hidden rounded-tarjeta border border-borde bg-superficie">
          {/* eslint-disable-next-line @next/next/no-img-element -- data URL local; el optimizador de Next no aplica */}
          <img
            src={foto.dataUrl}
            alt="Vista previa de la foto que vas a enviar"
            className="max-h-72 w-full bg-superficie-2 object-contain"
          />
          <figcaption className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
            <span className="text-texto-suave">Foto lista · {Math.max(1, Math.round(foto.bytes / 1024))} KB</span>
            <Boton variante="fantasma" onClick={quitar}>
              <IconoCerrar tamano={18} />
              Quitar foto
            </Boton>
          </figcaption>
        </figure>
      ) : (
        <div
          role="group"
          aria-labelledby={ids.titulo}
          aria-describedby={error ? ids.error : undefined}
          className="grid grid-cols-2 gap-2"
        >
          <BotonArchivo capture="environment" ocupado={foto.estado === "preparando"} alElegir={elegir}>
            <IconoCamara />
            Tomar foto
          </BotonArchivo>
          <BotonArchivo ocupado={foto.estado === "preparando"} alElegir={elegir}>
            <IconoGaleria />
            Elegir de la galería
          </BotonArchivo>
        </div>
      )}
      {foto.estado === "preparando" ? (
        <p className="mt-2 text-sm text-texto-suave" aria-live="polite">
          Preparando la foto…
        </p>
      ) : null}
    </Paso>
  );
}

type PropsArchivo = {
  capture?: "environment";
  ocupado: boolean;
  alElegir: (evento: ChangeEvent<HTMLInputElement>) => void;
  children: ReactNode;
};

function BotonArchivo({ capture, ocupado, alElegir, children }: PropsArchivo) {
  return (
    <label className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-chip border border-borde bg-superficie px-3 text-center text-[15px] leading-tight font-semibold text-texto transition-[border-color,transform] duration-150 hover:border-texto-suave focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-acento active:scale-[0.98] has-[:disabled]:cursor-default has-[:disabled]:opacity-60">
      {children}
      <input type="file" accept="image/*" capture={capture} disabled={ocupado} onChange={alElegir} className="sr-only" />
    </label>
  );
}
