// Pantalla de entrada al panel: tarjeta centrada con logo y dos formas de entrar, con cuenta
// (correo y contraseña) o con la clave compartida del panel. Ambas acaban en `alEntrar(token)`.
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Logo } from "@/components/Logo";
import { CampoTexto } from "@/components/cuenta/CampoTexto";
import { Boton, Chip, Tarjeta } from "@/components/ui";
import { iniciarSesion } from "@/lib/api";

interface Props {
  error: string | null;
  alEntrar: (clave: string) => Promise<void>;
}

type Modo = "cuenta" | "clave";

const MODOS: ReadonlyArray<{ id: Modo; texto: string }> = [
  { id: "cuenta", texto: "Con mi cuenta" },
  { id: "clave", texto: "Con la clave del panel" },
];

const MENSAJE_CREDENCIALES = "Correo o contraseña incorrectos.";

function Aviso({ mensaje }: { mensaje: string | null }) {
  if (mensaje === null) return null;
  return (
    <p role="alert" className="text-sm font-medium text-p-urgente">
      {mensaje}
    </p>
  );
}

function FormularioCuenta({ error, alEntrar }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fallo, setFallo] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando) return;
    setEnviando(true);
    setFallo(null);
    const r = await iniciarSesion({ email: email.trim(), password });
    if (r.ok) {
      await alEntrar(r.datos.token);
    } else {
      setFallo(r.error.status === 401 ? MENSAJE_CREDENCIALES : r.error.mensaje);
    }
    setEnviando(false);
  }

  return (
    <form onSubmit={enviar} className="mt-5 flex flex-col gap-4">
      <CampoTexto
        etiqueta="Correo"
        tipo="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
        inputMode="email"
        autoFocus
        required
      />
      <CampoTexto
        etiqueta="Contraseña"
        tipo="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="current-password"
        required
      />
      <Aviso mensaje={fallo ?? error} />
      <Boton type="submit" disabled={enviando} className="w-full">
        {enviando ? "Entrando…" : "Entrar"}
      </Boton>
    </form>
  );
}

function FormularioClave({ error, alEntrar }: Props) {
  const [clave, setClave] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando) return;
    setEnviando(true);
    await alEntrar(clave);
    setEnviando(false);
  }

  return (
    <form onSubmit={enviar} className="mt-5 flex flex-col gap-4">
      <CampoTexto
        etiqueta="Clave del panel"
        tipo="password"
        value={clave}
        onChange={(e) => setClave(e.target.value)}
        autoComplete="current-password"
        autoFocus
        required
        error={error}
      />
      <Boton type="submit" disabled={enviando} className="w-full">
        {enviando ? "Entrando…" : "Entrar"}
      </Boton>
    </form>
  );
}

export function ClavePanel({ error, alEntrar }: Props) {
  const [modo, setModo] = useState<Modo>("cuenta");

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <Tarjeta className="w-full max-w-sm p-6 shadow-xl shadow-carbon/5 sm:p-8">
        <Link href="/" aria-label="Ir al inicio" className="inline-flex rounded-chip">
          <Logo alto={36} />
        </Link>
        <h1 className="mt-6 font-display text-2xl font-bold">Panel de incidencias</h1>
        <p className="mt-1 text-sm text-texto-suave">
          {modo === "cuenta"
            ? "Entra con tu cuenta para ver y atender los reportes de tu sede."
            : "Escribe la clave del panel para ver y atender los reportes de tu sede."}
        </p>

        <div role="group" aria-label="Forma de entrar" className="mt-6 grid grid-cols-2 gap-2">
          {MODOS.map((m) => (
            <Chip
              key={m.id}
              seleccionado={modo === m.id}
              onClick={() => setModo(m.id)}
              className="w-full justify-center px-3 text-sm"
            >
              {m.texto}
            </Chip>
          ))}
        </div>

        {modo === "cuenta" ? (
          <FormularioCuenta key="cuenta" error={error} alEntrar={alEntrar} />
        ) : (
          <FormularioClave key="clave" error={error} alEntrar={alEntrar} />
        )}

        <p className="mt-6 text-center text-sm text-texto-suave">
          ¿Aún no tienes cuenta?{" "}
          <Link href="/registro" className="font-medium text-texto underline underline-offset-2">
            Crear cuenta
          </Link>
        </p>
      </Tarjeta>
    </main>
  );
}
