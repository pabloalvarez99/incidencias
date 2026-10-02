// Landing de Incidencias. Pide el catálogo a la API (revalidado cada minuto) y, si no responde,
// pinta la misma página con la copia de respaldo.
import type { Metadata } from "next";
import { obtenerCatalogo } from "@/lib/api";
import { BandaCierre } from "@/components/landing/BandaCierre";
import { Categorias } from "@/components/landing/Categorias";
import { ComoFunciona } from "@/components/landing/ComoFunciona";
import { Footer } from "@/components/landing/Footer";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { Plazos } from "@/components/landing/Plazos";
import { CATALOGO_RESPALDO } from "@/components/landing/respaldo";
import { Sucursales } from "@/components/landing/Sucursales";

export const metadata: Metadata = { title: "Incidencias" };

export default async function Inicio() {
  const resultado = await obtenerCatalogo({ next: { revalidate: 60 } });
  const catalogo = resultado.ok ? resultado.datos : CATALOGO_RESPALDO;

  return (
    <>
      <Header />
      <main className="flex-1">
        <Hero totalSucursales={catalogo.sucursales.length} />
        <ComoFunciona />
        <Categorias categorias={catalogo.categorias} />
        <Plazos prioridades={catalogo.prioridades} />
        <Sucursales sucursales={catalogo.sucursales} estados={catalogo.estados} />
        <BandaCierre />
      </main>
      <Footer />
    </>
  );
}
