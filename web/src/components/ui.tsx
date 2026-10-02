// Primitivas de interfaz compartidas: botón, enlace con forma de botón, chip, pill, tarjeta y badge.
// Todas usan los tokens de globals.css; nadie fuera de aquí repite colores de prioridad.
import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

type Variante = "primario" | "secundario" | "fantasma" | "contorno";

const baseBoton =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-chip px-5 text-[15px] font-semibold transition-[background-color,border-color,transform,opacity] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

const variantes: Record<Variante, string> = {
  primario: "bg-acento text-acento-texto hover:bg-acento-hover",
  secundario: "border border-borde bg-superficie text-texto hover:border-texto-suave",
  fantasma: "text-texto hover:bg-superficie-2",
  // Para fondos carbón fijos (héroe, banda de cierre), donde los tokens de superficie no aplican.
  contorno: "border border-pizarra text-marfil hover:bg-grafito",
};

type PropsBoton = ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante };

export function Boton({ variante = "primario", className = "", type = "button", ...props }: PropsBoton) {
  return <button type={type} className={`${baseBoton} ${variantes[variante]} ${className}`} {...props} />;
}

type PropsEnlace = {
  href: ComponentProps<typeof Link>["href"];
  variante?: Variante;
  className?: string;
  children: ReactNode;
};

export function Enlace({ href, variante = "primario", className = "", children }: PropsEnlace) {
  return (
    <Link href={href} className={`${baseBoton} ${variantes[variante]} ${className}`}>
      {children}
    </Link>
  );
}

type PropsChip = ButtonHTMLAttributes<HTMLButtonElement> & { seleccionado: boolean };

export function Chip({ seleccionado, className = "", children, ...props }: PropsChip) {
  const estado = seleccionado
    ? "border-acento bg-acento-suave text-texto"
    : "border-borde bg-superficie text-texto hover:border-texto-suave";
  return (
    <button
      type="button"
      aria-pressed={seleccionado}
      className={`inline-flex min-h-12 items-center gap-2 rounded-chip border px-4 text-left text-[15px] font-medium transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] ${estado} ${className}`}
      {...props}
    >
      {seleccionado ? <IconoCheck /> : null}
      {children}
    </button>
  );
}

export type Tono = "urgente" | "alta" | "media" | "baja" | "neutro";

const tonos: Record<Tono, string> = {
  urgente: "border-p-urgente text-p-urgente",
  alta: "border-p-alta text-p-alta",
  media: "border-p-media text-p-media",
  baja: "border-p-baja text-p-baja",
  neutro: "border-borde text-texto-suave",
};

export const bordesPrioridad: Record<Tono, string> = {
  urgente: "border-l-p-urgente",
  alta: "border-l-p-alta",
  media: "border-l-p-media",
  baja: "border-l-p-baja",
  neutro: "border-l-borde",
};

export function tonoDePrioridad(id: string): Tono {
  switch (id) {
    case "urgente":
    case "alta":
    case "media":
    case "baja":
      return id;
    default:
      return "neutro";
  }
}

export function Pill({ tono, children, className = "" }: { tono: Tono; children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${tonos[tono]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Vencido() {
  return (
    <span className="inline-flex items-center rounded-full bg-vencido-fondo px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-vencido-texto">
      Vencido
    </span>
  );
}

export function Tarjeta({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-tarjeta border border-borde bg-superficie ${className}`}>{children}</div>;
}

export function IconoCheck() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
