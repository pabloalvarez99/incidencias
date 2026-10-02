// Ícono de pantalla de inicio para iOS (PNG 180x180): fondo carbón y la corona MCH centrada al 70 %.
// Satori no soporta stroke-dasharray, así que los 8 segmentos del anillo se trazan como arcos sueltos.
import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const CENTRO = 32;
const RADIO = 21;
const SEGMENTOS = 8;
const HUECO = 3.2;
const MEDIO_ARCO = ((2 * Math.PI * RADIO) / SEGMENTOS - HUECO) / RADIO / 2;

function punto(angulo: number): string {
  const x = CENTRO + RADIO * Math.cos(angulo);
  const y = CENTRO + RADIO * Math.sin(angulo);
  return `${x.toFixed(3)} ${y.toFixed(3)}`;
}

const ARCOS = Array.from({ length: SEGMENTOS }, (_, i) => {
  const eje = (i * 2 * Math.PI) / SEGMENTOS;
  return `M ${punto(eje - MEDIO_ARCO)} A ${RADIO} ${RADIO} 0 0 1 ${punto(eje + MEDIO_ARCO)}`;
});

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0f1012",
        }}
      >
        <svg width={152} height={152} viewBox="0 0 64 64">
          {ARCOS.map((d) => (
            <path key={d} d={d} fill="none" stroke="#515559" strokeWidth={11} />
          ))}
          <circle cx={CENTRO} cy={CENTRO} r={12} fill="none" stroke="#fe7500" strokeWidth={2} />
        </svg>
      </div>
    ),
    size,
  );
}
