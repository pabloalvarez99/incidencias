// Logotipo de MCH Mining Solution en SVG: corona de broca de 8 segmentos, "MCH" en naranja y el
// descriptor en gris. Se dibuja con vectores para que sea nítido en cualquier tamaño y tema.
type Props = {
  alto?: number;
  tono?: "claro" | "oscuro";
  className?: string;
};

const SEGMENTOS = 8;
const RADIO = 21;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;
const HUECO = 3.2;
const SEGMENTO = CIRCUNFERENCIA / SEGMENTOS - HUECO;

export function Logo({ alto = 40, tono = "oscuro", className = "" }: Props) {
  const ancho = Math.round(alto * (248 / 64));
  // "claro" es para fondos carbón fijos; el tono por defecto sigue al tema vía tokens.
  const gris = tono === "claro" ? "#c9ccce" : "var(--logo-anillo)";
  const descriptor = tono === "claro" ? "#a3a8ad" : "var(--logo-texto)";

  return (
    <svg
      viewBox="0 0 248 64"
      width={ancho}
      height={alto}
      role="img"
      aria-label="MCH Mining Solution"
      className={className}
    >
      <circle
        cx="32"
        cy="32"
        r={RADIO}
        fill="none"
        stroke={gris}
        strokeWidth="11"
        strokeDasharray={`${SEGMENTO} ${HUECO}`}
        strokeDashoffset={SEGMENTO / 2}
      />
      <circle cx="32" cy="32" r="12" fill="none" stroke="#fe7500" strokeWidth="1.5" opacity="0.9" />
      <text
        x="68"
        y="39"
        fontFamily="var(--font-sora), ui-sans-serif, system-ui, sans-serif"
        fontSize="34"
        fontWeight="800"
        fontStyle="italic"
        letterSpacing="-1.5"
        fill="#fe7500"
      >
        MCH
      </text>
      <text
        x="69"
        y="56"
        fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
        fontSize="11.5"
        fontWeight="500"
        letterSpacing="2.6"
        fill={descriptor}
      >
        MINING SOLUTION
      </text>
    </svg>
  );
}

// Solo la corona, para favicon, cargas y el fallback del héroe 3D.
export function Corona({ tamano = 160, className = "" }: { tamano?: number; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={tamano} height={tamano} aria-hidden="true" className={className}>
      <circle
        cx="32"
        cy="32"
        r={RADIO}
        fill="none"
        stroke="#515559"
        strokeWidth="11"
        strokeDasharray={`${SEGMENTO} ${HUECO}`}
        strokeDashoffset={SEGMENTO / 2}
      />
      <circle cx="32" cy="32" r="12" fill="none" stroke="#fe7500" strokeWidth="1.5" />
    </svg>
  );
}
