// Cliente tipado de la API de Incidencias. Todo lo que cruza la red se valida aquí y sale como
// tipos del dominio; el resto de la app confía en estos tipos y nunca vuelve a validar.

export const ESTADOS = ["abierto", "en_proceso", "resuelto"] as const;
export type EstadoId = (typeof ESTADOS)[number];

export interface Negocio {
  nombre: string;
  lema: string;
}

export interface Categoria {
  id: string;
  label: string;
  icono: string;
  responsable: string;
}

export interface Prioridad {
  id: string;
  label: string;
  descripcion: string;
  sla_minutos: number | null;
}

export interface EstadoCatalogo {
  id: EstadoId;
  label: string;
}

export interface Catalogo {
  negocio: Negocio;
  sucursales: string[];
  categorias: Categoria[];
  prioridades: Prioridad[];
  estados: EstadoCatalogo[];
}

export interface TicketPanel {
  id: string;
  folio: string;
  categoria: string;
  prioridad: string;
  sucursal: string;
  descripcion: string;
  reportante: string;
  estado: EstadoId;
  responsable: string;
  tiene_foto: boolean;
  creado_en: string;
  actualizado_en: string;
  vence_en: string | null;
  vencido: boolean;
}

export type Conteos = Record<EstadoId | "todos", number>;

export interface ListaTickets {
  tickets: TicketPanel[];
  conteos: Conteos;
  ahora: string;
}

export interface TicketCreado {
  id: string;
  folio: string;
  responsable: string;
}

export interface NuevoTicket {
  categoria: string;
  prioridad: string;
  sucursal: string;
  descripcion: string;
  reportante?: string;
  foto_base64?: string;
}

export interface ErrorApi {
  status: number;
  code: string;
  mensaje: string;
}

export type Resultado<T> = { ok: true; datos: T } | { ok: false; error: ErrorApi };

function esObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function esTexto(v: unknown): v is string {
  return typeof v === "string";
}

function esNumero(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

function esBooleano(v: unknown): v is boolean {
  return typeof v === "boolean";
}

export function esEstadoId(v: unknown): v is EstadoId {
  return esTexto(v) && ESTADOS.some((e) => e === v);
}

function parsearLista<T>(u: unknown, parsear: (x: unknown) => T | null): T[] | null {
  if (!Array.isArray(u)) return null;
  const salida: T[] = [];
  for (const x of u) {
    const p = parsear(x);
    if (p === null) return null;
    salida.push(p);
  }
  return salida;
}

function parsearCategoria(u: unknown): Categoria | null {
  if (!esObjeto(u)) return null;
  const { id, label, icono, responsable } = u;
  if (!esTexto(id) || !esTexto(label) || !esTexto(icono) || !esTexto(responsable)) return null;
  return { id, label, icono, responsable };
}

function parsearPrioridad(u: unknown): Prioridad | null {
  if (!esObjeto(u)) return null;
  const { id, label, descripcion, sla_minutos } = u;
  if (!esTexto(id) || !esTexto(label) || !esTexto(descripcion)) return null;
  if (sla_minutos !== null && !esNumero(sla_minutos)) return null;
  return { id, label, descripcion, sla_minutos: sla_minutos ?? null };
}

function parsearEstadoCatalogo(u: unknown): EstadoCatalogo | null {
  if (!esObjeto(u)) return null;
  const { id, label } = u;
  if (!esEstadoId(id) || !esTexto(label)) return null;
  return { id, label };
}

export function parsearCatalogo(u: unknown): Catalogo | null {
  if (!esObjeto(u) || !esObjeto(u.negocio)) return null;
  const { nombre, lema } = u.negocio;
  if (!esTexto(nombre) || !esTexto(lema)) return null;
  const sucursales = parsearLista(u.sucursales, (x) => (esTexto(x) ? x : null));
  const categorias = parsearLista(u.categorias, parsearCategoria);
  const prioridades = parsearLista(u.prioridades, parsearPrioridad);
  const estados = parsearLista(u.estados, parsearEstadoCatalogo);
  if (!sucursales || !categorias || !prioridades || !estados) return null;
  return { negocio: { nombre, lema }, sucursales, categorias, prioridades, estados };
}

export function parsearTicket(u: unknown): TicketPanel | null {
  if (!esObjeto(u)) return null;
  const {
    id,
    folio,
    categoria,
    prioridad,
    sucursal,
    descripcion,
    reportante,
    estado,
    responsable,
    tiene_foto,
    creado_en,
    actualizado_en,
    vence_en,
    vencido,
  } = u;
  if (
    !esTexto(id) ||
    !esTexto(folio) ||
    !esTexto(categoria) ||
    !esTexto(prioridad) ||
    !esTexto(sucursal) ||
    !esTexto(descripcion) ||
    !esTexto(reportante) ||
    !esEstadoId(estado) ||
    !esTexto(responsable) ||
    !esBooleano(tiene_foto) ||
    !esTexto(creado_en) ||
    !esTexto(actualizado_en) ||
    !esBooleano(vencido)
  ) {
    return null;
  }
  if (vence_en !== null && !esTexto(vence_en)) return null;
  return {
    id,
    folio,
    categoria,
    prioridad,
    sucursal,
    descripcion,
    reportante,
    estado,
    responsable,
    tiene_foto,
    creado_en,
    actualizado_en,
    vence_en: vence_en ?? null,
    vencido,
  };
}

function parsearConteos(u: unknown): Conteos | null {
  if (!esObjeto(u)) return null;
  const { abierto, en_proceso, resuelto, todos } = u;
  if (!esNumero(abierto) || !esNumero(en_proceso) || !esNumero(resuelto) || !esNumero(todos)) {
    return null;
  }
  return { abierto, en_proceso, resuelto, todos };
}

function parsearListaTickets(u: unknown): ListaTickets | null {
  if (!esObjeto(u)) return null;
  const tickets = parsearLista(u.tickets, parsearTicket);
  const conteos = parsearConteos(u.conteos);
  if (!tickets || !conteos || !esTexto(u.ahora)) return null;
  return { tickets, conteos, ahora: u.ahora };
}

function parsearTicketCreado(u: unknown): TicketCreado | null {
  if (!esObjeto(u)) return null;
  const { id, folio, responsable } = u;
  if (!esTexto(id) || !esTexto(folio) || !esTexto(responsable)) return null;
  return { id, folio, responsable };
}

function parsearError(u: unknown, status: number): ErrorApi {
  if (esObjeto(u) && esTexto(u.error) && esTexto(u.code)) {
    return { status, code: u.code, mensaje: u.error };
  }
  return {
    status,
    code: "ERROR_DESCONOCIDO",
    mensaje:
      status >= 500
        ? "El servidor tuvo un problema. Intenta de nuevo en un momento."
        : "Algo salió mal. Intenta de nuevo.",
  };
}

// En el navegador las rutas son relativas y Next las reenvía a la API. En el servidor se usa API_URL.
function baseUrl(): string {
  if (typeof window !== "undefined") return "";
  return process.env.API_URL ?? "http://127.0.0.1:3001";
}

async function pedir<T>(
  ruta: string,
  init: RequestInit,
  parsear: (u: unknown) => T | null,
): Promise<Resultado<T>> {
  let res: Response;
  try {
    res = await fetch(`${baseUrl()}${ruta}`, init);
  } catch {
    return {
      ok: false,
      error: {
        status: 0,
        code: "SIN_RED",
        mensaje: "No hay conexión. Revisa tu internet e intenta de nuevo.",
      },
    };
  }
  let cuerpo: unknown = null;
  try {
    cuerpo = await res.json();
  } catch {
    cuerpo = null;
  }
  if (!res.ok) return { ok: false, error: parsearError(cuerpo, res.status) };
  const datos = parsear(cuerpo);
  if (datos === null) {
    return {
      ok: false,
      error: {
        status: res.status,
        code: "RESPUESTA_INESPERADA",
        mensaje: "El servidor respondió algo que no entendimos.",
      },
    };
  }
  return { ok: true, datos };
}

function conClave(clave: string): Record<string, string> {
  return { Authorization: `Bearer ${clave}` };
}

export function obtenerCatalogo(init: RequestInit = {}): Promise<Resultado<Catalogo>> {
  return pedir("/api/config", init, parsearCatalogo);
}

export function crearTicket(nuevo: NuevoTicket): Promise<Resultado<TicketCreado>> {
  return pedir(
    "/api/tickets",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nuevo),
    },
    parsearTicketCreado,
  );
}

export interface FiltroLista {
  estado?: EstadoId | "todos";
  categoria?: string;
  sucursal?: string;
}

export function listarTickets(clave: string, filtro: FiltroLista = {}): Promise<Resultado<ListaTickets>> {
  const q = new URLSearchParams();
  if (filtro.estado && filtro.estado !== "todos") q.set("estado", filtro.estado);
  if (filtro.categoria) q.set("categoria", filtro.categoria);
  if (filtro.sucursal) q.set("sucursal", filtro.sucursal);
  const qs = q.toString();
  return pedir(
    `/api/tickets${qs ? `?${qs}` : ""}`,
    { headers: conClave(clave), cache: "no-store" },
    parsearListaTickets,
  );
}

export function cambiarEstado(clave: string, id: string, estado: EstadoId): Promise<Resultado<TicketPanel>> {
  return pedir(
    `/api/tickets/${id}`,
    {
      method: "PATCH",
      headers: { ...conClave(clave), "Content-Type": "application/json" },
      body: JSON.stringify({ estado }),
    },
    parsearTicket,
  );
}

export function urlFoto(id: string): string {
  return `/api/tickets/${id}/foto`;
}

// Cuentas de usuario para el panel. El token de sesión viaja igual que la clave del panel
// (Authorization: Bearer) y el servidor acepta cualquiera de los dos.
export type RolUsuario = "admin" | "encargado";

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: RolUsuario;
}

export interface Sesion {
  token: string;
  usuario: Usuario;
}

export interface NuevoUsuario {
  nombre: string;
  email: string;
  password: string;
}

export interface Credenciales {
  email: string;
  password: string;
}

function esRol(v: unknown): v is RolUsuario {
  return v === "admin" || v === "encargado";
}

function parsearUsuario(u: unknown): Usuario | null {
  if (!esObjeto(u)) return null;
  const { id, nombre, email, rol } = u;
  if (!esTexto(id) || !esTexto(nombre) || !esTexto(email) || !esRol(rol)) return null;
  return { id, nombre, email, rol };
}

function parsearSesion(u: unknown): Sesion | null {
  if (!esObjeto(u) || !esTexto(u.token)) return null;
  const usuario = parsearUsuario(u.usuario);
  return usuario ? { token: u.token, usuario } : null;
}

export function crearUsuario(nuevo: NuevoUsuario): Promise<Resultado<Sesion>> {
  return pedir(
    "/api/usuarios",
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(nuevo) },
    parsearSesion,
  );
}

export function iniciarSesion(credenciales: Credenciales): Promise<Resultado<Sesion>> {
  return pedir(
    "/api/sesion",
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(credenciales) },
    parsearSesion,
  );
}

export function obtenerSesion(token: string): Promise<Resultado<Usuario>> {
  return pedir("/api/sesion", { headers: conClave(token), cache: "no-store" }, parsearUsuario);
}
