// Campo de texto con etiqueta, error inline anunciado por aria-describedby y, en contraseñas, botón
// de mostrar/ocultar. Lo comparten el registro de cuenta y la pantalla de entrada al panel.
import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { IconoOjo, IconoOjoCerrado } from "@/components/panel/Iconos";

type Tipo = "text" | "email" | "password";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "type" | "className"> & {
  etiqueta: string;
  tipo?: Tipo;
  error?: ReactNode;
};

const claseEntrada =
  "min-h-12 w-full rounded-chip border border-borde bg-fondo px-4 text-base text-texto transition-[border-color] duration-150 hover:border-texto-suave aria-invalid:border-p-urgente";

export function CampoTexto({ etiqueta, tipo = "text", error, ...props }: Props) {
  const idCampo = useId();
  const idError = useId();
  const [visible, setVisible] = useState(false);
  const esContrasena = tipo === "password";
  const hayError = error !== undefined && error !== null;

  return (
    <div>
      <label htmlFor={idCampo} className="text-sm font-medium">
        {etiqueta}
      </label>
      <div className="relative mt-1.5">
        <input
          id={idCampo}
          type={esContrasena && visible ? "text" : tipo}
          aria-invalid={hayError || undefined}
          aria-describedby={hayError ? idError : undefined}
          className={`${claseEntrada} ${esContrasena ? "pr-12" : ""}`}
          {...props}
        />
        {esContrasena ? (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={visible}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-chip text-texto-suave hover:text-texto"
          >
            {visible ? <IconoOjoCerrado /> : <IconoOjo />}
          </button>
        ) : null}
      </div>
      {hayError ? (
        <p id={idError} role="alert" className="mt-2 text-sm font-medium text-p-urgente">
          {error}
        </p>
      ) : null}
    </div>
  );
}
