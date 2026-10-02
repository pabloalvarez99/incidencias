// Textos de tiempo del panel ("hace 5 min", "vence en 2 h 15 min") y el reloj corregido con la hora
// del servidor, para que los plazos no dependan del reloj del teléfono del encargado.

const MINUTO = 60_000;

// Todo se expresa en minutos enteros redondeados: el reloj del panel avanza en pasos de 10 s y
// truncar haría que "40 min" se viera como "39 min" justo antes del límite.
export function tiempoRelativo(fecha: Date, ahora: Date): string {
  const ms = ahora.getTime() - fecha.getTime();
  if (!Number.isFinite(ms)) return "";
  if (ms < 45_000) return "hace un momento";
  const minutos = Math.max(1, Math.round(ms / MINUTO));
  if (minutos < 60) return `hace ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `hace ${horas} h`;
  const dias = Math.floor(horas / 24);
  return dias === 1 ? "hace 1 día" : `hace ${dias} días`;
}

function duracion(ms: number): string {
  const total = Math.round(ms / MINUTO);
  if (total < 1) return "menos de un minuto";
  const dias = Math.floor(total / (24 * 60));
  const horas = Math.floor((total % (24 * 60)) / 60);
  const minutos = total % 60;
  if (dias > 0) return `${dias} ${dias === 1 ? "día" : "días"}${horas > 0 ? ` ${horas} h` : ""}`;
  if (horas > 0) return `${horas} h${minutos > 0 ? ` ${minutos} min` : ""}`;
  return `${minutos} min`;
}

export function textoPlazo(venceEn: string | null, ahora: Date, vencido: boolean): string {
  if (venceEn === null) return "sin plazo";
  const vence = new Date(venceEn).getTime();
  if (!Number.isFinite(vence)) return "sin plazo";
  const restante = vence - ahora.getTime();
  if (vencido) return `venció hace ${duracion(Math.max(0, -restante))}`;
  if (restante <= 0) return "vence ahora";
  return `vence en ${duracion(restante)}`;
}

// Milisegundos que el reloj del servidor va por delante del cliente (negativo si va atrás).
export function desfaseServidor(ahoraServidor: string, ahoraCliente: number): number {
  const servidor = new Date(ahoraServidor).getTime();
  return Number.isFinite(servidor) ? servidor - ahoraCliente : 0;
}

export function relojServidor(ahoraServidor: string): () => Date {
  const desfase = desfaseServidor(ahoraServidor, Date.now());
  return () => new Date(Date.now() + desfase);
}
