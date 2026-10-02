// Logotipo de MCH+ Mining Xperience en SVG: corona de 8 segmentos en degradado de grises, "MCH+" en
// naranja con el signo más en un tono claro y el descriptor en gris. Vectorial para ser nítido en cualquier tamaño.
type Tono = "claro" | "oscuro";

type Props = {
  alto?: number;
  tono?: Tono;
  className?: string;
};

const CENTRO = 32;
const RADIO = 21;
const GROSOR = 11;
const SEGMENTOS = 8;
const HUECO = 4.5;
const MEDIO_ARCO = ((2 * Math.PI * RADIO) / SEGMENTOS - HUECO) / RADIO / 2;

// Del más oscuro (arriba a la derecha) al más claro, girando en sentido contrario al reloj, como en el logo oficial.
const GRISES: Record<Tono, string[]> = {
  oscuro: ["#4f5457", "#6e7275", "#8f9396", "#adb0b2", "#c3c5c7", "#d6d8d9", "#e4e5e6", "#eceded"],
  claro: ["#8b9094", "#a0a4a7", "#b4b7ba", "#c6c9cb", "#d6d8d9", "#e3e4e5", "#eeeeef", "#f6f6f6"],
};

function punto(angulo: number): string {
  return `${(CENTRO + RADIO * Math.cos(angulo)).toFixed(3)} ${(CENTRO + RADIO * Math.sin(angulo)).toFixed(3)}`;
}

function Segmentos({ tono }: { tono: Tono }) {
  return (
    <>
      {GRISES[tono].map((color, i) => {
        const eje = -Math.PI / 4 - (i * 2 * Math.PI) / SEGMENTOS;
        const d = `M ${punto(eje - MEDIO_ARCO)} A ${RADIO} ${RADIO} 0 0 1 ${punto(eje + MEDIO_ARCO)}`;
        return <path key={color} d={d} fill="none" stroke={color} strokeWidth={GROSOR} />;
      })}
    </>
  );
}

export function Logo({ alto = 40, tono = "oscuro", className = "" }: Props) {
  const ancho = Math.round(alto * (248 / 64));
  const descriptor = tono === "claro" ? "#c9ccce" : "#5f6367";

  return (
    <svg
      viewBox="0 0 248 64"
      width={ancho}
      height={alto}
      role="img"
      aria-label="MCH+ Mining Xperience"
      className={className}
    >
      <Segmentos tono={tono} />
      <text
        x="60"
        y="38"
        fontFamily="var(--font-sora), ui-sans-serif, system-ui, sans-serif"
        fontSize="31"
        fontWeight="800"
        letterSpacing="-1"
        fill="#ec7601"
      >
        MCH
        <tspan dx="-3" fill="#f4ad73">
          +
        </tspan>
      </text>
      <text
        x="61"
        y="55"
        fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
        fontSize="12.5"
        fontWeight="500"
        letterSpacing="0.2"
        fill={descriptor}
      >
        Mining Xperience
      </text>
    </svg>
  );
}

// Solo la corona, para cargas y el respaldo del héroe 3D (va sobre carbón, por eso el tono claro por defecto).
export function Corona({
  tamano = 160,
  tono = "claro",
  className = "",
}: {
  tamano?: number;
  tono?: Tono;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 64 64" width={tamano} height={tamano} aria-hidden="true" className={className}>
      <Segmentos tono={tono} />
    </svg>
  );
}
