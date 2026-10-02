// Ruta /panel: componente de servidor que fija el título y monta el panel (cliente).
import type { Metadata } from "next";
import { Panel } from "@/components/panel/Panel";

export const metadata: Metadata = { title: "Panel" };

export default function PaginaPanel() {
  return <Panel />;
}
