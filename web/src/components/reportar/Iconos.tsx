// Iconos SVG en línea del flujo de reporte: uno por icono del catálogo de categorías, más cámara,
// galería, flecha del select, cerrar y el check grande de éxito. Toman el color del texto.
import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement> & { tamano?: number };

function Svg({ tamano = 22, children, ...props }: Props) {
  return (
    <svg
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function IconoCategoria({ icono, tamano }: { icono: string; tamano?: number }) {
  switch (icono) {
    case "caja":
      return <IconoCaja tamano={tamano} />;
    case "engranaje":
      return <IconoEngranaje tamano={tamano} />;
    case "monitor":
      return <IconoMonitor tamano={tamano} />;
    case "documento":
      return <IconoDocumento tamano={tamano} />;
    default:
      // "puntos" y cualquier icono nuevo que el catálogo agregue antes que este archivo.
      return <IconoPuntos tamano={tamano} />;
  }
}

export function IconoCaja(props: Props) {
  return (
    <Svg {...props}>
      <path d="M12 3l8 4.2v9.6L12 21l-8-4.2V7.2L12 3Z" />
      <path d="M4 7.2l8 4.2 8-4.2" />
      <path d="M12 11.4V21" />
      <path d="M8 5.1l8 4.2" />
    </Svg>
  );
}

export function IconoEngranaje(props: Props) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="7.5" />
      <circle cx="12" cy="12" r="3" />
      <path d="M19.5 12H22M12 19.5V22M4.5 12H2M12 4.5V2M17.3 17.3l1.77 1.77M6.7 17.3l-1.77 1.77M6.7 6.7 4.93 4.93M17.3 6.7l1.77-1.77" />
    </Svg>
  );
}

export function IconoMonitor(props: Props) {
  return (
    <Svg {...props}>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </Svg>
  );
}

export function IconoDocumento(props: Props) {
  return (
    <Svg {...props}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6M9 17h6" />
    </Svg>
  );
}

export function IconoPuntos(props: Props) {
  return (
    <Svg {...props}>
      <circle cx="6" cy="12" r="1.25" fill="currentColor" />
      <circle cx="12" cy="12" r="1.25" fill="currentColor" />
      <circle cx="18" cy="12" r="1.25" fill="currentColor" />
    </Svg>
  );
}

export function IconoCamara(props: Props) {
  return (
    <Svg {...props}>
      <path d="M4 8a2 2 0 0 1 2-2h2l1.2-1.8a1 1 0 0 1 .8-.4h4a1 1 0 0 1 .8.4L16 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z" />
      <circle cx="12" cy="13" r="3.5" />
    </Svg>
  );
}

export function IconoGaleria(props: Props) {
  return (
    <Svg {...props}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="m21 16-5-5-9 9" />
    </Svg>
  );
}

export function IconoChevron(props: Props) {
  return (
    <Svg {...props}>
      <path d="m6 9 6 6 6-6" />
    </Svg>
  );
}

export function IconoCerrar(props: Props) {
  return (
    <Svg {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

export function IconoCheckGrande(props: Props) {
  return (
    <Svg tamano={40} strokeWidth="2.5" {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Svg>
  );
}
