// Pasos 3, 4 y 6: sucursal (select nativo), descripción (textarea con contador) y nombre.
// Cada control toma su título como <label> y anuncia su error por aria-describedby.
import { IconoChevron } from "./Iconos";
import { DESCRIPCION_MAX, DESCRIPCION_MIN, contar, idsDeCampo } from "./modelo";
import { Paso } from "./Paso";

const claseControl =
  "w-full rounded-chip border border-borde bg-superficie text-[15px] text-texto transition-[border-color] duration-150 hover:border-texto-suave aria-invalid:border-p-urgente";

type PropsTexto = {
  valor: string;
  alCambiar: (valor: string) => void;
  error?: string;
};

type PropsSucursal = {
  sucursales: string[] | null;
  valor: string | null;
  alCambiar: (sucursal: string) => void;
  error?: string;
};

export function PasoSucursal({ sucursales, valor, alCambiar, error }: PropsSucursal) {
  const ids = idsDeCampo("sucursal");
  return (
    <Paso numero={3} campo="sucursal" titulo="Sucursal" conControl completo={valor !== null} error={error}>
      <div className="relative">
        <select
          id={ids.control}
          value={valor ?? ""}
          onChange={(evento) => alCambiar(evento.currentTarget.value)}
          disabled={sucursales === null}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? ids.error : undefined}
          className={`${claseControl} min-h-12 appearance-none pr-11 pl-4 font-medium disabled:opacity-60`}
        >
          <option value="" disabled>
            {sucursales === null ? "Cargando sucursales…" : "Elige tu sucursal"}
          </option>
          {(sucursales ?? []).map((sucursal) => (
            <option key={sucursal} value={sucursal}>
              {sucursal}
            </option>
          ))}
        </select>
        <IconoChevron className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-texto-suave" />
      </div>
    </Paso>
  );
}

export function PasoDescripcion({ valor, alCambiar, error }: PropsTexto) {
  const ids = idsDeCampo("descripcion");
  const idContador = `${ids.control}-contador`;
  const largo = contar(valor);
  const excedido = largo > DESCRIPCION_MAX;
  const completo = !excedido && contar(valor.trim()) >= DESCRIPCION_MIN;
  return (
    <Paso numero={4} campo="descripcion" titulo="Descripción" conControl completo={completo} error={error}>
      <textarea
        id={ids.control}
        value={valor}
        onChange={(evento) => alCambiar(evento.currentTarget.value)}
        rows={4}
        placeholder="Cuéntanos qué pasó y dónde"
        aria-invalid={error || excedido ? true : undefined}
        aria-describedby={error ? `${ids.error} ${idContador}` : idContador}
        className={`${claseControl} resize-y px-4 py-3 leading-relaxed placeholder:text-texto-suave/70`}
      />
      <p
        id={idContador}
        className={`mt-1.5 text-right font-mono text-xs tabular-nums ${excedido ? "font-semibold text-p-urgente" : "text-texto-suave"}`}
      >
        {largo} / {DESCRIPCION_MAX}
      </p>
    </Paso>
  );
}

export function PasoNombre({ valor, alCambiar, error }: PropsTexto) {
  const ids = idsDeCampo("nombre");
  return (
    <Paso numero={6} campo="nombre" titulo="Tu nombre" opcional conControl completo={valor.trim() !== ""} error={error}>
      <input
        id={ids.control}
        type="text"
        value={valor}
        onChange={(evento) => alCambiar(evento.currentTarget.value)}
        autoComplete="name"
        placeholder="Nombre y apellido"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? ids.error : undefined}
        className={`${claseControl} min-h-12 px-4 placeholder:text-texto-suave/70`}
      />
      <p className="mt-1.5 text-xs text-texto-suave">Lo recordamos en este teléfono para la próxima vez.</p>
    </Paso>
  );
}
