// Pantalla de entrada al panel: tarjeta centrada con logo y el campo de clave con mostrar/ocultar.
import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { Logo } from "@/components/Logo";
import { Boton, Tarjeta } from "@/components/ui";
import { IconoOjo, IconoOjoCerrado } from "./Iconos";

interface Props {
  error: string | null;
  alEntrar: (clave: string) => Promise<void>;
}

export function ClavePanel({ error, alEntrar }: Props) {
  const [clave, setClave] = useState("");
  const [visible, setVisible] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const idCampo = useId();
  const idError = useId();

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando) return;
    setEnviando(true);
    await alEntrar(clave);
    setEnviando(false);
  }

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <Tarjeta className="w-full max-w-sm p-6 shadow-xl shadow-carbon/5 sm:p-8">
        <Link href="/" aria-label="Ir al inicio" className="inline-flex rounded-chip">
          <Logo alto={36} />
        </Link>
        <h1 className="mt-6 font-display text-2xl font-bold">Panel de incidencias</h1>
        <p className="mt-1 text-sm text-texto-suave">
          Escribe la clave del panel para ver y atender los reportes de tu sede.
        </p>

        <form onSubmit={enviar} className="mt-6 flex flex-col gap-4">
          <div>
            <label htmlFor={idCampo} className="text-sm font-medium">
              Clave del panel
            </label>
            <div className="relative mt-1.5">
              <input
                id={idCampo}
                type={visible ? "text" : "password"}
                value={clave}
                onChange={(e) => setClave(e.target.value)}
                autoComplete="current-password"
                autoFocus
                required
                aria-invalid={error !== null}
                aria-describedby={error === null ? undefined : idError}
                className="min-h-12 w-full rounded-chip border border-borde bg-fondo px-4 pr-12 text-base text-texto transition-[border-color] duration-150 hover:border-texto-suave"
              />
              <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? "Ocultar clave" : "Mostrar clave"}
                aria-pressed={visible}
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-chip text-texto-suave hover:text-texto"
              >
                {visible ? <IconoOjoCerrado /> : <IconoOjo />}
              </button>
            </div>
            {error === null ? null : (
              <p id={idError} role="alert" className="mt-2 text-sm font-medium text-p-urgente">
                {error}
              </p>
            )}
          </div>
          <Boton type="submit" disabled={enviando} className="w-full">
            {enviando ? "Entrando…" : "Entrar"}
          </Boton>
        </form>
      </Tarjeta>
    </main>
  );
}
