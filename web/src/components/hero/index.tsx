"use client";
// Punto de entrada del héroe visual: carga la escena 3D solo en el navegador y muestra la corona del
// logo en SVG mientras llega, o en su lugar si hay prefers-reduced-motion, falta WebGL o la escena falla.
import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";
import { Corona } from "@/components/Logo";
import { usePrefiereMenosMovimiento, useSoportaWebGL } from "./usePreferencias";

function Marcador() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <Corona tamano={280} className="h-auto w-[54%] max-w-[280px]" />
    </div>
  );
}

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false, loading: Marcador });

type EstadoLimite = { fallo: boolean };

class LimiteError extends Component<{ children: ReactNode; respaldo: ReactNode }, EstadoLimite> {
  state: EstadoLimite = { fallo: false };

  static getDerivedStateFromError(): EstadoLimite {
    return { fallo: true };
  }

  componentDidCatch(error: unknown) {
    console.error("La escena 3D del héroe falló y se mostró el respaldo en SVG.", error);
  }

  render() {
    return this.state.fallo ? this.props.respaldo : this.props.children;
  }
}

export function HeroVisual({ className = "" }: { className?: string }) {
  const menosMovimiento = usePrefiereMenosMovimiento();
  const webgl = useSoportaWebGL();
  const escena = webgl && !menosMovimiento;

  return (
    <div className={`relative mx-auto aspect-square w-full max-w-[520px] ${className}`} aria-hidden="true">
      <div className="pointer-events-none absolute inset-[6%] rounded-full bg-[radial-gradient(closest-side,rgba(254,117,0,0.16),rgba(254,117,0,0.04)_58%,transparent_78%)]" />
      {escena ? (
        <LimiteError respaldo={<Marcador />}>
          <HeroScene respaldo={<Marcador />} />
        </LimiteError>
      ) : (
        <Marcador />
      )}
    </div>
  );
}
