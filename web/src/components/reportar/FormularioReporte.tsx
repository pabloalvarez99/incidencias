"use client";
// Formulario de reporte en seis pasos: guarda el borrador, valida al enviar, manda el ticket y
// reemplaza el formulario por la pantalla de éxito con el folio.
import { type FormEvent, useState, useSyncExternalStore } from "react";
import { Boton, Tarjeta } from "@/components/ui";
import { type ErrorApi, type TicketCreado, crearTicket } from "@/lib/api";
import { borrar, guardar, leer } from "@/lib/almacen";
import { CampoFoto } from "./CampoFoto";
import { PasoDescripcion, PasoNombre, PasoSucursal } from "./CamposTexto";
import { Exito } from "./Exito";
import {
  type Borrador,
  type Errores,
  borradorVacio,
  campoDelError,
  idsDeCampo,
  nombreEfectivo,
  primerCampoConError,
  sinErroresDe,
  validar,
} from "./modelo";
import { PasoCategoria } from "./PasoCategoria";
import { PasoUrgencia } from "./PasoUrgencia";
import { Toast } from "./Toast";
import { useCatalogo } from "./useCatalogo";

type Pantalla = { fase: "formulario" } | { fase: "enviando" } | { fase: "exito"; creado: TicketCreado };

const sinSuscripcion = () => () => {};

function useNombreRecordado(): string {
  return useSyncExternalStore(sinSuscripcion, () => leer("nombre") ?? "", () => "");
}

function enfocarPrimerError(errores: Errores): void {
  const campo = primerCampoConError(errores);
  if (campo === null) return;
  const ids = idsDeCampo(campo);
  const seccion = document.getElementById(ids.seccion);
  if (seccion === null) return;
  seccion.scrollIntoView({ block: "center" });
  const control = document.getElementById(ids.control) ?? seccion.querySelector("button, input, select, textarea");
  if (control instanceof HTMLElement) control.focus({ preventScroll: true });
}

export function FormularioReporte() {
  const { catalogo, fallo, reintentar } = useCatalogo();
  const nombreRecordado = useNombreRecordado();
  const [borrador, setBorrador] = useState<Borrador>(() => borradorVacio(null));
  const [errores, setErrores] = useState<Errores>({});
  const [pantalla, setPantalla] = useState<Pantalla>({ fase: "formulario" });
  const [aviso, setAviso] = useState<string | null>(null);

  function cambiar(cambios: Partial<Borrador>): void {
    setBorrador((previo) => ({ ...previo, ...cambios }));
    setErrores((previos) => sinErroresDe(previos, cambios));
  }

  async function enviar(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    if (pantalla.fase === "enviando") return;
    const validacion = validar(borrador, nombreRecordado);
    if (!validacion.ok) {
      setErrores(validacion.errores);
      enfocarPrimerError(validacion.errores);
      return;
    }
    setErrores({});
    setPantalla({ fase: "enviando" });
    const resultado = await crearTicket(validacion.ticket);
    if (resultado.ok) {
      if (validacion.ticket.reportante === undefined) borrar("nombre");
      else guardar("nombre", validacion.ticket.reportante);
      setPantalla({ fase: "exito", creado: resultado.datos });
      window.scrollTo({ top: 0 });
      return;
    }
    setPantalla({ fase: "formulario" });
    const campo = campoDelError(resultado.error);
    if (campo === null) {
      setAviso(resultado.error.mensaje);
      return;
    }
    const delServidor: Errores = { [campo]: resultado.error.mensaje };
    setErrores(delServidor);
    enfocarPrimerError(delServidor);
  }

  function reportarOtro(): void {
    setBorrador((previo) => borradorVacio(previo.nombre));
    setErrores({});
    setPantalla({ fase: "formulario" });
    window.scrollTo({ top: 0 });
  }

  if (pantalla.fase === "exito") {
    return <Exito creado={pantalla.creado} alReportarOtro={reportarOtro} />;
  }

  const enviando = pantalla.fase === "enviando";
  return (
    <>
      <h1 className="text-3xl font-bold">Reportar un problema</h1>
      <p className="mt-1 text-texto-suave">Elige, describe y envía. Tarda menos de un minuto.</p>
      {catalogo === null && fallo !== null ? <SinCatalogo fallo={fallo} alReintentar={reintentar} /> : null}
      <form noValidate onSubmit={enviar} className="mt-8 flex flex-col gap-9">
        <PasoCategoria
          categorias={catalogo?.categorias ?? null}
          valor={borrador.categoria}
          alCambiar={(categoria) => cambiar({ categoria })}
          error={errores.categoria}
        />
        <PasoUrgencia
          prioridades={catalogo?.prioridades ?? null}
          valor={borrador.prioridad}
          alCambiar={(prioridad) => cambiar({ prioridad })}
          error={errores.prioridad}
        />
        <PasoSucursal
          sucursales={catalogo?.sucursales ?? null}
          valor={borrador.sucursal}
          alCambiar={(sucursal) => cambiar({ sucursal })}
          error={errores.sucursal}
        />
        <PasoDescripcion
          valor={borrador.descripcion}
          alCambiar={(descripcion) => cambiar({ descripcion })}
          error={errores.descripcion}
        />
        <CampoFoto
          foto={borrador.foto}
          alCambiar={(foto) => cambiar({ foto })}
          alFallar={(mensaje) => setErrores((previos) => ({ ...previos, foto: mensaje }))}
          error={errores.foto}
        />
        <PasoNombre
          valor={nombreEfectivo(borrador, nombreRecordado)}
          alCambiar={(nombre) => cambiar({ nombre })}
          error={errores.nombre}
        />
        <div className="sticky bottom-0 z-10 -mx-4 border-t border-borde bg-superficie/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
          <Boton type="submit" disabled={enviando} aria-busy={enviando} className="w-full">
            {enviando ? "Enviando…" : "Enviar reporte"}
          </Boton>
        </div>
      </form>
      <Toast mensaje={aviso} alCerrar={() => setAviso(null)} />
    </>
  );
}

function SinCatalogo({ fallo, alReintentar }: { fallo: ErrorApi; alReintentar: () => void }) {
  return (
    <Tarjeta className="mt-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <p role="alert" className="text-sm">
        <span className="font-semibold">No pudimos cargar las opciones del formulario.</span>{" "}
        <span className="text-texto-suave">{fallo.mensaje}</span>
      </p>
      <Boton variante="secundario" onClick={alReintentar} className="shrink-0">
        Reintentar
      </Boton>
    </Tarjeta>
  );
}
