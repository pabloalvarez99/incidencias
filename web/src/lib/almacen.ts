// Acceso a localStorage con try/catch. En modo privado o con datos bloqueados falla en silencio
// y la app sigue funcionando sin recordar nada.

const CLAVES = {
  nombre: "incidencias.nombre",
  clavePanel: "incidencias.clave_panel",
  catalogo: "incidencias.catalogo.v1",
} as const;

export type ClaveAlmacen = keyof typeof CLAVES;

export function leer(clave: ClaveAlmacen): string | null {
  try {
    return window.localStorage.getItem(CLAVES[clave]);
  } catch {
    return null;
  }
}

export function guardar(clave: ClaveAlmacen, valor: string): void {
  try {
    window.localStorage.setItem(CLAVES[clave], valor);
  } catch {
    // Sin almacenamiento disponible: la app sigue sin recordar.
  }
}

export function borrar(clave: ClaveAlmacen): void {
  try {
    window.localStorage.removeItem(CLAVES[clave]);
  } catch {
    // Nada que borrar.
  }
}

export function leerJson<T>(clave: ClaveAlmacen, parsear: (u: unknown) => T | null): T | null {
  const crudo = leer(clave);
  if (crudo === null) return null;
  try {
    const valor: unknown = JSON.parse(crudo);
    return parsear(valor);
  } catch {
    return null;
  }
}

export function guardarJson(clave: ClaveAlmacen, valor: unknown): void {
  guardar(clave, JSON.stringify(valor));
}
