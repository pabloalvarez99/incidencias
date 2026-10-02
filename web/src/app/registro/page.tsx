// Ruta /registro: componente de servidor que fija el título y monta el formulario de cuenta (cliente).
import type { Metadata } from "next";
import { FormularioRegistro } from "@/components/cuenta/FormularioRegistro";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function PaginaRegistro() {
  return <FormularioRegistro />;
}
