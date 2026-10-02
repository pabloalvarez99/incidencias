// Pie de página sobre carbón, a continuación de la banda de cierre: logo, descriptor, sedes y año.
import { Logo } from "@/components/Logo";
import { Contenedor } from "./Seccion";

export function Footer() {
  const anio = new Date().getFullYear();
  return (
    <footer className="border-t border-grafito-2 bg-carbon text-pizarra-claro">
      <Contenedor className="flex flex-col gap-8 py-12 md:flex-row md:items-end md:justify-between">
        <div>
          <Logo alto={36} tono="claro" />
          <p className="mt-4 text-[15px] text-humo">Especialistas en productos de perforación a diamante</p>
        </div>
        <div className="flex flex-col gap-2 text-sm md:items-end">
          <p>Chihuahua · Hermosillo · Guadalajara</p>
          <p>© {anio} MCH Mining Solution</p>
        </div>
      </Contenedor>
    </footer>
  );
}
