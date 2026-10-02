// Vista previa al compartir el enlace (Open Graph, PNG 1200x630): corona MCH grande a la izquierda y
// a la derecha "MCH MINING SOLUTION", "Incidencias" y el lema, sobre carbón con un halo naranja tenue.
import { ImageResponse } from "next/og";

export const alt = "MCH Mining Solution · Incidencias";
export const size = { width: 1200, height: 630 };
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

const HALO =
  "radial-gradient(circle at 23.5% 50%, rgba(254,117,0,0.18) 0%, rgba(254,117,0,0.07) 20%, rgba(254,117,0,0) 38%)";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          padding: "0 96px",
          backgroundColor: "#0f1012",
          backgroundImage: HALO,
          fontFamily: "geist",
        }}
      >
        <svg width={374} height={374} viewBox="4.5 4.5 55 55">
          {ARCOS.map((d) => (
            <path key={d} d={d} fill="none" stroke="#515559" strokeWidth={11} />
          ))}
          <circle cx={CENTRO} cy={CENTRO} r={12} fill="none" stroke="#fe7500" strokeWidth={1.5} />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 80 }}>
          <div
            style={{
              fontSize: 26,
              letterSpacing: 7,
              color: "#fe7500",
              WebkitTextStrokeWidth: 0.6,
              WebkitTextStrokeColor: "#fe7500",
            }}
          >
            MCH MINING SOLUTION
          </div>
          <div
            style={{
              marginTop: 18,
              fontSize: 104,
              lineHeight: 1,
              letterSpacing: 1,
              color: "#f5f3ef",
              whiteSpace: "nowrap",
              WebkitTextStrokeWidth: 4,
              WebkitTextStrokeColor: "#f5f3ef",
            }}
          >
            Incidencias
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 28,
              fontSize: 34,
              lineHeight: 1.3,
              color: "#c9ccce",
            }}
          >
            <div>Reporta un problema</div>
            <div>en menos de un minuto</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
