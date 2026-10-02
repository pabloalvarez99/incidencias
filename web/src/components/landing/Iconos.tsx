// Iconos de línea de 24 px para la landing. Heredan el color del texto, trazo 1.75 y van ocultos
// a lectores de pantalla; el texto que acompaña a cada uno ya dice lo que significan.
import type { ReactNode } from "react";

type Props = { className?: string };

function Trazo({ children, className = "" }: Props & { children: ReactNode }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export function IconoCaja(props: Props) {
  return (
    <Trazo {...props}>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
      <path d="M4 7.5l8 4.5 8-4.5" />
      <path d="M12 12v9" />
      <path d="M8 5.25l8 4.5" />
    </Trazo>
  );
}

export function IconoEngranaje(props: Props) {
  return (
    <Trazo {...props}>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.28 5.28l1.77 1.77M16.95 16.95l1.77 1.77M5.28 18.72l1.77-1.77M16.95 7.05l1.77-1.77" />
    </Trazo>
  );
}

export function IconoMonitor(props: Props) {
  return (
    <Trazo {...props}>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </Trazo>
  );
}

export function IconoDocumento(props: Props) {
  return (
    <Trazo {...props}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6M9 17h4" />
    </Trazo>
  );
}

export function IconoPuntos(props: Props) {
  return (
    <Trazo {...props}>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </Trazo>
  );
}

export function IconoCuadricula(props: Props) {
  return (
    <Trazo {...props}>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
    </Trazo>
  );
}

export function IconoReloj(props: Props) {
  return (
    <Trazo {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </Trazo>
  );
}

export function IconoEnviar(props: Props) {
  return (
    <Trazo {...props}>
      <path d="M21 3L10.5 13.5" />
      <path d="M21 3L14 21l-3.5-7.5L3 10 21 3Z" />
    </Trazo>
  );
}

export function IconoFolio(props: Props) {
  return (
    <Trazo {...props}>
      <path d="M4.5 9h15M4.5 15h15M10 3.5L8 20.5M16 3.5l-2 17" />
    </Trazo>
  );
}

export function IconoEdificio(props: Props) {
  return (
    <Trazo {...props}>
      <rect x="4" y="3" width="16" height="18" rx="1.5" />
      <path d="M9 7.5h2M13 7.5h2M9 11.5h2M13 11.5h2M9 15.5h2M13 15.5h2" />
      <path d="M10 21v-2.5h4V21" />
    </Trazo>
  );
}

export function IconoPin(props: Props) {
  return (
    <Trazo {...props}>
      <path d="M12 21.5s-7-6.1-7-11.5a7 7 0 0 1 14 0c0 5.4-7 11.5-7 11.5Z" />
      <circle cx="12" cy="10" r="2.5" />
    </Trazo>
  );
}

export function IconoTablero(props: Props) {
  return (
    <Trazo {...props}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18M9 21V9" />
    </Trazo>
  );
}

export function IconoFlecha(props: Props) {
  return (
    <Trazo {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Trazo>
  );
}

export function IconoCategoria({ icono, className }: Props & { icono: string }) {
  switch (icono) {
    case "caja":
      return <IconoCaja className={className} />;
    case "engranaje":
      return <IconoEngranaje className={className} />;
    case "monitor":
      return <IconoMonitor className={className} />;
    case "documento":
      return <IconoDocumento className={className} />;
    default:
      return <IconoPuntos className={className} />;
  }
}
