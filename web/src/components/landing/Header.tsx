// Barra fija y translúcida sobre el héroe: logo, navegación de escritorio y acceso al panel.
// En móvil solo quedan el logo y el botón.
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Enlace } from "@/components/ui";
import { Contenedor } from "./Seccion";

const NAVEGACION = [
  { href: "#como-funciona", texto: "Cómo funciona" },
  { href: "/reportar", texto: "Reportar" },
] as const;

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-marfil/10 bg-carbon/70 backdrop-blur-md">
      <Contenedor className="flex h-16 items-center justify-between gap-6 md:h-20">
        <Link href="/" className="-ml-1 inline-flex min-h-11 items-center rounded-chip px-1">
          <Logo alto={36} tono="claro" className="h-8 w-auto md:h-9" />
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
          {NAVEGACION.map((enlace) => (
            <Link
              key={enlace.href}
              href={enlace.href}
              className="inline-flex min-h-11 items-center rounded-chip px-3 text-[15px] font-medium text-humo transition-colors duration-150 hover:text-marfil"
            >
              {enlace.texto}
            </Link>
          ))}
        </nav>
        <Enlace href="/panel" className="shrink-0">
          Entrar al panel
        </Enlace>
      </Contenedor>
    </header>
  );
}
