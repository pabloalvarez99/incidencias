// Copia literal de shared/catalogo.json. La landing lo usa cuando la API no responde,
// así la página se ve completa aunque el servidor esté caído.
import type { Catalogo } from "@/lib/api";

export const CATALOGO_RESPALDO: Catalogo = {
  negocio: {
    nombre: "MCH+ Mining Xperience",
    lema: "Reporta un problema en menos de un minuto",
  },
  sucursales: ["Guadalajara", "Chihuahua", "Hermosillo"],
  categorias: [
    { id: "pedidos", label: "Pedidos y logística", icono: "caja", responsable: "Jefe de Logística" },
    { id: "maquinaria", label: "Maquinaria y equipos", icono: "engranaje", responsable: "Jefe de Taller" },
    { id: "sistemas", label: "Sistemas y software", icono: "monitor", responsable: "Soporte de Sistemas" },
    {
      id: "administrativo",
      label: "Administrativo y finanzas",
      icono: "documento",
      responsable: "Administración y Finanzas",
    },
    { id: "otro", label: "Otro", icono: "puntos", responsable: "Gerencia de Sucursal" },
  ],
  prioridades: [
    { id: "urgente", label: "Urgente", descripcion: "Mismo día, 4 horas", sla_minutos: 240 },
    { id: "alta", label: "Alta", descripcion: "48 horas", sla_minutos: 2880 },
    { id: "media", label: "Media", descripcion: "5 días", sla_minutos: 7200 },
    { id: "baja", label: "Baja", descripcion: "Sin plazo", sla_minutos: null },
  ],
  estados: [
    { id: "abierto", label: "Abierto" },
    { id: "en_proceso", label: "En proceso" },
    { id: "resuelto", label: "Resuelto" },
  ],
};
