// Prepara una foto en el navegador antes de enviarla: respeta la orientación EXIF, la encoge a
// 1280 px de lado mayor y la exporta como JPEG, bajando calidad y tamaño hasta quedar bajo ~450 KB.

const OBJETIVO_BYTES = 450 * 1024;
const INTENTOS = [
  { ladoMax: 1280, calidad: 0.8 },
  { ladoMax: 1280, calidad: 0.65 },
  { ladoMax: 1024, calidad: 0.65 },
] as const;
const NO_LEIBLE = "No pudimos leer la foto. Prueba con otra.";

type Intento = (typeof INTENTOS)[number];

export type FotoComprimida =
  | { ok: true; dataUrl: string; bytes: number }
  | { ok: false; mensaje: string };

interface Fuente {
  imagen: CanvasImageSource;
  ancho: number;
  alto: number;
  liberar: () => void;
}

export async function comprimirImagen(archivo: File): Promise<FotoComprimida> {
  // Algunas cámaras entregan el archivo con type vacío; solo rechazamos lo que sí declara otro tipo.
  if (archivo.type !== "" && !archivo.type.startsWith("image/")) {
    return { ok: false, mensaje: NO_LEIBLE };
  }
  const fuente = await decodificar(archivo);
  if (fuente === null) return { ok: false, mensaje: NO_LEIBLE };
  try {
    const [primero, ...siguientes] = INTENTOS;
    let salida = exportarJpeg(fuente, primero);
    for (const intento of siguientes) {
      if (salida === null || salida.bytes <= OBJETIVO_BYTES) break;
      salida = exportarJpeg(fuente, intento);
    }
    return salida === null ? { ok: false, mensaje: NO_LEIBLE } : { ok: true, ...salida };
  } finally {
    fuente.liberar();
  }
}

async function decodificar(archivo: File): Promise<Fuente | null> {
  if (typeof createImageBitmap === "function") {
    try {
      const mapa = await createImageBitmap(archivo, { imageOrientation: "from-image" });
      return { imagen: mapa, ancho: mapa.width, alto: mapa.height, liberar: () => mapa.close() };
    } catch {
      // Formato u opción sin soporte en este navegador: <img> también aplica la orientación EXIF.
    }
  }
  return decodificarConImg(archivo);
}

function decodificarConImg(archivo: File): Promise<Fuente | null> {
  return new Promise((resolver) => {
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => {
      resolver({
        imagen: img,
        ancho: img.naturalWidth,
        alto: img.naturalHeight,
        liberar: () => URL.revokeObjectURL(url),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolver(null);
    };
    img.src = url;
  });
}

function exportarJpeg(fuente: Fuente, { ladoMax, calidad }: Intento): { dataUrl: string; bytes: number } | null {
  if (fuente.ancho === 0 || fuente.alto === 0) return null;
  const escala = Math.min(1, ladoMax / Math.max(fuente.ancho, fuente.alto));
  const ancho = Math.max(1, Math.round(fuente.ancho * escala));
  const alto = Math.max(1, Math.round(fuente.alto * escala));
  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  const contexto = lienzo.getContext("2d");
  if (contexto === null) return null;
  try {
    // JPEG no tiene transparencia: sin este fondo, un PNG con zonas transparentes saldría negro.
    contexto.fillStyle = "#ffffff";
    contexto.fillRect(0, 0, ancho, alto);
    contexto.drawImage(fuente.imagen, 0, 0, ancho, alto);
    const dataUrl = lienzo.toDataURL("image/jpeg", calidad);
    if (!dataUrl.startsWith("data:image/jpeg;base64,")) return null;
    return { dataUrl, bytes: bytesDeDataUrl(dataUrl) };
  } catch {
    return null;
  }
}

function bytesDeDataUrl(dataUrl: string): number {
  const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
  const relleno = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return (base64.length * 3) / 4 - relleno;
}
