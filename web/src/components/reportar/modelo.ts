// Estado del formulario de reporte y sus reglas: qué falta antes de enviar, cómo se arma el
// ticket y a qué campo pertenece cada error del servidor. Sin React, para razonar aparte.
import type { ErrorApi, NuevoTicket } from "@/lib/api";

export const DESCRIPCION_MIN = 10;
export const DESCRIPCION_MAX = 1000;
export const NOMBRE_MAX = 80;

export const CAMPOS = ["categoria", "prioridad", "sucursal", "descripcion", "foto", "nombre"] as const;
export type Campo = (typeof CAMPOS)[number];
export type Errores = Partial<Record<Campo, string>>;

export type EstadoFoto =
  | { estado: "sin_foto" }
  | { estado: "preparando" }
  | { estado: "lista"; dataUrl: string; bytes: number };

export interface Borrador {
  categoria: string | null;
  prioridad: string | null;
  sucursal: string | null;
  descripcion: string;
  foto: EstadoFoto;
  // null mientras el usuario no toca el campo: entonces vale el nombre recordado en el teléfono.
  nombre: string | null;
}

export function borradorVacio(nombre: string | null): Borrador {
  return { categoria: null, prioridad: null, sucursal: null, descripcion: "", foto: { estado: "sin_foto" }, nombre };
}

export function nombreEfectivo(borrador: Borrador, recordado: string): string {
  return borrador.nombre ?? recordado;
}

// Cuenta como el servidor (chars().count()): puntos de código, para que un emoji valga 1 y no 2.
export function contar(texto: string): number {
  return [...texto].length;
}

export type Validacion = { ok: true; ticket: NuevoTicket } | { ok: false; errores: Errores };

export function validar(borrador: Borrador, nombreRecordado: string): Validacion {
  const { categoria, prioridad, sucursal } = borrador;
  const errores: Errores = {};
  if (categoria === null) errores.categoria = "Elige una categoría.";
  if (prioridad === null) errores.prioridad = "Elige qué tan urgente es.";
  if (sucursal === null) errores.sucursal = "Elige tu sucursal.";

  const descripcion = borrador.descripcion.trim();
  const largo = contar(descripcion);
  if (largo < DESCRIPCION_MIN) {
    errores.descripcion = `Cuéntanos qué pasó, mínimo ${DESCRIPCION_MIN} caracteres.`;
  } else if (largo > DESCRIPCION_MAX) {
    errores.descripcion = `La descripción no puede pasar de ${DESCRIPCION_MAX} caracteres.`;
  }
  if (borrador.foto.estado === "preparando") errores.foto = "Espera un momento, la foto se está preparando.";

  const nombre = nombreEfectivo(borrador, nombreRecordado).trim();
  if (contar(nombre) > NOMBRE_MAX) errores.nombre = `Tu nombre no puede pasar de ${NOMBRE_MAX} caracteres.`;

  // Los tres nulos ya dejaron su mensaje arriba; se repiten solo para que TypeScript los descarte.
  if (categoria === null || prioridad === null || sucursal === null || primerCampoConError(errores) !== null) {
    return { ok: false, errores };
  }
  const ticket: NuevoTicket = { categoria, prioridad, sucursal, descripcion };
  if (nombre !== "") ticket.reportante = nombre;
  if (borrador.foto.estado === "lista") ticket.foto_base64 = borrador.foto.dataUrl;
  return { ok: true, ticket };
}

export function primerCampoConError(errores: Errores): Campo | null {
  return CAMPOS.find((campo) => errores[campo] !== undefined) ?? null;
}

export function sinErroresDe(errores: Errores, cambios: Partial<Borrador>): Errores {
  const restantes: Errores = {};
  for (const campo of CAMPOS) {
    const mensaje = errores[campo];
    if (mensaje !== undefined && !(campo in cambios)) restantes[campo] = mensaje;
  }
  return restantes;
}

const PREFIJOS: Record<Campo, string> = {
  categoria: "CATEGORIA_",
  prioridad: "PRIORIDAD_",
  sucursal: "SUCURSAL_",
  descripcion: "DESCRIPCION_",
  foto: "FOTO_",
  nombre: "NOMBRE_",
};

export function campoDelError(error: ErrorApi): Campo | null {
  return CAMPOS.find((campo) => error.code.startsWith(PREFIJOS[campo])) ?? null;
}

export interface IdsCampo {
  seccion: string;
  titulo: string;
  control: string;
  error: string;
}

export function idsDeCampo(campo: Campo): IdsCampo {
  const base = `reporte-${campo}`;
  return { seccion: base, titulo: `${base}-titulo`, control: `${base}-control`, error: `${base}-error` };
}
