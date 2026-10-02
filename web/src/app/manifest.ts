// Web App Manifest de Incidencias: nombre, colores de marca e íconos para que el sitio se pueda
// instalar en el celular como app independiente. Next lo sirve en /manifest.webmanifest.
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MCH+ Mining Xperience · Incidencias",
    short_name: "Incidencias",
    description:
      "Sistema de incidencias de MCH+ Mining Xperience. Reporta un problema desde tu celular en menos de un minuto y dale seguimiento.",
    start_url: "/",
    display: "standalone",
    background_color: "#0f1012",
    theme_color: "#fe7500",
    lang: "es-MX",
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/apple-icon", type: "image/png", sizes: "180x180" },
    ],
  };
}
