"use client";
// Registro de encargados: valida nombre, correo y contraseña, crea la cuenta y guarda el token donde
// el panel espera la clave, así al llegar a /panel ya está dentro.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { guardarValor } from "@/components/panel/almacenReactivo";
import { Boton, Tarjeta } from "@/components/ui";
import { crearUsuario, type NuevoUsuario } from "@/lib/api";
import { CampoTexto } from "./CampoTexto";

type Campo = keyof NuevoUsuario;
type Errores = Partial<Record<Campo, ReactNode>>;

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validar(valores: NuevoUsuario): Errores {
  const errores: Errores = {};
  const nombre = valores.nombre.trim();
  if (nombre.length < 2 || nombre.length > 80) errores.nombre = "Escribe tu nombre.";
  if (!CORREO.test(valores.email.trim())) errores.email = "Escribe un correo válido.";
  if (valores.password.length < 8) errores.password = "La contraseña debe tener al menos 8 caracteres.";
  return errores;
}

function ErrorCorreoEnUso() {
  return (
    <>
      Ya hay una cuenta con este correo.{" "}
      <Link href="/panel" className="underline underline-offset-2 hover:text-texto">
        Inicia sesión
      </Link>
      .
    </>
  );
}

export function FormularioRegistro() {
  const router = useRouter();
  const [valores, setValores] = useState<NuevoUsuario>({ nombre: "", email: "", password: "" });
  const [errores, setErrores] = useState<Errores>({});
  const [aviso, setAviso] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  function cambiar(campo: Campo, valor: string): void {
    setValores((v) => ({ ...v, [campo]: valor }));
    setErrores((e) => (e[campo] === undefined ? e : { ...e, [campo]: undefined }));
  }

  async function enviar(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (enviando) return;
    const nuevos = validar(valores);
    if (Object.values(nuevos).some((x) => x !== undefined)) {
      setErrores(nuevos);
      return;
    }
    setErrores({});
    setAviso(null);
    setEnviando(true);
    const r = await crearUsuario({
      nombre: valores.nombre.trim(),
      email: valores.email.trim(),
      password: valores.password,
    });
    if (r.ok) {
      guardarValor("clavePanel", r.datos.token);
      router.push("/panel");
      return;
    }
    setEnviando(false);
    if (r.error.code === "EMAIL_EN_USO") {
      setErrores({ email: <ErrorCorreoEnUso /> });
      return;
    }
    setAviso(r.error.mensaje);
  }

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <Tarjeta className="w-full max-w-sm p-6 shadow-xl shadow-carbon/5 sm:p-8">
        <Link href="/" aria-label="Ir al inicio" className="inline-flex rounded-chip">
          <Logo alto={36} />
        </Link>
        <h1 className="mt-6 font-display text-2xl font-bold">Crear cuenta</h1>
        <p className="mt-1 text-sm text-texto-suave">
          Para encargados de MCH. Con tu cuenta entras al panel de incidencias.
        </p>

        <form onSubmit={enviar} noValidate className="mt-6 flex flex-col gap-4">
          {aviso === null ? null : (
            <p role="alert" className="rounded-chip border border-p-urgente/40 bg-superficie-2 px-4 py-3 text-sm font-medium text-p-urgente">
              {aviso}
            </p>
          )}
          <CampoTexto
            etiqueta="Nombre"
            value={valores.nombre}
            onChange={(e) => cambiar("nombre", e.target.value)}
            autoComplete="name"
            autoFocus
            maxLength={80}
            error={errores.nombre}
          />
          <CampoTexto
            etiqueta="Correo"
            tipo="email"
            value={valores.email}
            onChange={(e) => cambiar("email", e.target.value)}
            autoComplete="email"
            inputMode="email"
            error={errores.email}
          />
          <CampoTexto
            etiqueta="Contraseña"
            tipo="password"
            value={valores.password}
            onChange={(e) => cambiar("password", e.target.value)}
            autoComplete="new-password"
            error={errores.password}
          />
          <Boton type="submit" disabled={enviando} className="w-full">
            {enviando ? "Creando cuenta…" : "Crear cuenta"}
          </Boton>
        </form>

        <p className="mt-6 text-center text-sm text-texto-suave">
          ¿Ya tienes cuenta?{" "}
          <Link href="/panel" className="font-medium text-texto underline underline-offset-2">
            Inicia sesión
          </Link>
        </p>
      </Tarjeta>
    </main>
  );
}
