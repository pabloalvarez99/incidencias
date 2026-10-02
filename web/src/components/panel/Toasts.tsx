// Avisos breves abajo de la pantalla (error y éxito) que se van solos a los 4 s, con su hook.
import { useCallback, useRef, useState } from "react";
import { IconoCheck } from "@/components/ui";
import { IconoAlerta } from "./Iconos";

export type VarianteToast = "error" | "exito";
export type Avisar = (variante: VarianteToast, texto: string) => void;

interface Toast {
  id: number;
  variante: VarianteToast;
  texto: string;
}

const DURACION_MS = 4000;

const estilos: Record<VarianteToast, string> = {
  error: "border-transparent bg-vencido-fondo text-vencido-texto",
  exito: "border-borde bg-superficie text-texto",
};

export function useToasts(): { toasts: Toast[]; avisar: Avisar } {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const siguiente = useRef(0);

  const avisar = useCallback<Avisar>((variante, texto) => {
    siguiente.current += 1;
    const id = siguiente.current;
    setToasts((lista) => [...lista, { id, variante, texto }]);
    setTimeout(() => setToasts((lista) => lista.filter((t) => t.id !== id)), DURACION_MS);
  }, []);

  return { toasts, avisar };
}

export function Toasts({ toasts }: { toasts: Toast[] }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex flex-col items-center gap-2 px-4"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex w-full max-w-md items-center gap-2.5 rounded-chip border px-4 py-3 text-sm font-medium shadow-lg ${estilos[t.variante]}`}
        >
          <span className={`shrink-0 ${t.variante === "exito" ? "text-acento-tinta" : ""}`}>
            {t.variante === "exito" ? <IconoCheck /> : <IconoAlerta tamano={18} />}
          </span>
          <span>{t.texto}</span>
        </div>
      ))}
    </div>
  );
}
