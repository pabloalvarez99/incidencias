"use client";
// Escena 3D del héroe: la corona de broca del logo MCH hecha materia (8 segmentos metálicos, aro
// naranja emisivo y diamantes) con giro lento, flotación y paralaje; se pausa fuera de pantalla.
import { Canvas, useFrame, useThree, type CameraProps, type Dpr, type GLProps } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import {
  CircleGeometry,
  MathUtils,
  MeshStandardMaterial,
  OctahedronGeometry,
  TorusGeometry,
  type Group,
} from "three";
import { useConsultaMedia, usePestanaVisible } from "./usePreferencias";

const SEGMENTOS = 8;
const PASO = (Math.PI * 2) / SEGMENTOS;
const HUECO = 0.09;
const ARCO = PASO - HUECO;
const RADIO = 1.6;
const TUBO = 0.42;
const RADIO_DIAMANTE = RADIO + TUBO - 0.03;
const GIRO = 0.25;
const INCLINACION = 0.35;
const PARALAJE_MAX = MathUtils.degToRad(8);
// El radio exterior (2.02) rebasa la mitad visible del encuadre a 6.2 u con fov 32 (1.78), así que la
// corona se encoge hasta ocupar ~87 % del alto y deja aire para la flotación y el paralaje.
const ESCALA_BASE = 0.72;
const INDICES = Array.from({ length: SEGMENTOS }, (_, i) => i);

const CAMARA: CameraProps = { fov: 32, position: [0, 0, 6.2] };
const GL: GLProps = { antialias: true, alpha: true, powerPreference: "high-performance" };
const DPR: Dpr = [1, 1.5];

type Puntero = { x: number; y: number };

function crearRecursos() {
  return {
    arco: new TorusGeometry(RADIO, TUBO, 24, 40, ARCO),
    // TorusGeometry con arco parcial deja los extremos del tubo abiertos; las tapas (mismos 24 lados
    // que la sección del tubo) cierran cada segmento para que se lea como metal sólido.
    tapa: new CircleGeometry(TUBO, 24),
    aro: new TorusGeometry(1.0, 0.03, 16, 96),
    diamante: new OctahedronGeometry(0.12),
    metal: new MeshStandardMaterial({ color: "#5a5f64", metalness: 0.9, roughness: 0.32 }),
    naranja: new MeshStandardMaterial({ color: "#fe7500", emissive: "#fe7500", emissiveIntensity: 2 }),
    gema: new MeshStandardMaterial({ color: "#e8ecef", metalness: 1, roughness: 0.1 }),
  };
}

type PropsCorona = { puntero: RefObject<Puntero>; escala: number; animar: boolean };

function Corona3D({ puntero, escala, animar }: PropsCorona) {
  const recursos = useMemo(() => crearRecursos(), []);
  useEffect(
    () => () => {
      for (const recurso of Object.values(recursos)) recurso.dispose();
    },
    [recursos],
  );

  const invalidate = useThree((estado) => estado.invalidate);
  // setFrameloop("always") solo cambia la bandera y el reloj; el requestAnimationFrame lo rearranca invalidate.
  useEffect(() => {
    if (animar) invalidate();
  }, [animar, invalidate]);

  const paralaje = useRef<Group>(null);
  const corona = useRef<Group>(null);

  useFrame((_, delta) => {
    if (!paralaje.current || !corona.current) return;
    const dt = Math.min(delta, 1 / 30);
    corona.current.rotation.y += GIRO * dt;
    const { x, y } = puntero.current;
    paralaje.current.rotation.x = MathUtils.damp(paralaje.current.rotation.x, -y * PARALAJE_MAX, 6, dt);
    paralaje.current.rotation.y = MathUtils.damp(paralaje.current.rotation.y, x * PARALAJE_MAX, 6, dt);
  });

  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 5, 6]} intensity={2.2} color="#fff3e6" />
      <directionalLight position={[-5, -2, -4]} intensity={0.8} color="#9fb4c7" />
      {/* decay 0: con la atenuación física por defecto, 1.5 cd a ~6.7 u no dejarían contorno visible. */}
      <spotLight position={[0, 3, -6]} intensity={1.5} color="#fe7500" decay={0} />
      <group ref={paralaje} scale={escala}>
        <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.4}>
          <group ref={corona} rotation={[INCLINACION, 0, 0]}>
            {INDICES.map((i) => (
              <group key={i} rotation={[0, 0, i * PASO - ARCO / 2]}>
                <mesh geometry={recursos.arco} material={recursos.metal} />
                <mesh
                  geometry={recursos.tapa}
                  material={recursos.metal}
                  position={[RADIO, 0, 0]}
                  rotation={[Math.PI / 2, 0, 0]}
                />
                <group rotation={[0, 0, ARCO]}>
                  <mesh
                    geometry={recursos.tapa}
                    material={recursos.metal}
                    position={[RADIO, 0, 0]}
                    rotation={[-Math.PI / 2, 0, 0]}
                  />
                </group>
              </group>
            ))}
            {INDICES.map((i) => (
              <mesh
                key={i}
                geometry={recursos.diamante}
                material={recursos.gema}
                position={[Math.cos(i * PASO) * RADIO_DIAMANTE, Math.sin(i * PASO) * RADIO_DIAMANTE, 0]}
                rotation={[0, 0, i * PASO]}
              />
            ))}
            <mesh geometry={recursos.aro} material={recursos.naranja} />
            <pointLight intensity={1.5} distance={2.6} color="#fe7500" />
          </group>
        </Float>
      </group>
    </>
  );
}

export default function HeroScene({ respaldo }: { respaldo?: ReactNode }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const puntero = useRef<Puntero>({ x: 0, y: 0 });
  const [enPantalla, setEnPantalla] = useState(true);
  const [listo, setListo] = useState(false);
  const pestanaVisible = usePestanaVisible();
  const compacto = useConsultaMedia("(max-width: 639px)");
  const animar = listo && enPantalla && pestanaVisible;

  useEffect(() => {
    const elemento = contenedor.current;
    if (!elemento) return;
    const observador = new IntersectionObserver(
      (entradas) => setEnPantalla(entradas.some((entrada) => entrada.isIntersecting)),
      { rootMargin: "64px" },
    );
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  function moverPuntero(evento: PointerEvent<HTMLDivElement>) {
    const caja = evento.currentTarget.getBoundingClientRect();
    puntero.current.x = ((evento.clientX - caja.left) / caja.width) * 2 - 1;
    puntero.current.y = ((evento.clientY - caja.top) / caja.height) * 2 - 1;
  }

  function soltarPuntero() {
    puntero.current.x = 0;
    puntero.current.y = 0;
  }

  return (
    <div ref={contenedor} className="absolute inset-0" onPointerMove={moverPuntero} onPointerLeave={soltarPuntero}>
      <div className={`absolute inset-0 transition-opacity duration-700 ${listo ? "opacity-0" : "opacity-100"}`}>
        {respaldo}
      </div>
      <div className={`absolute inset-0 transition-opacity duration-700 ${listo ? "opacity-100" : "opacity-0"}`}>
        <Canvas
          dpr={DPR}
          gl={GL}
          camera={CAMARA}
          frameloop={animar ? "always" : "never"}
          onCreated={({ gl, scene, camera }) => {
            // Compila los shaders en paralelo antes del primer cuadro para no congelar el hilo en móviles.
            // El tope de 800 ms evita que un driver que nunca resuelve la promesa deje la escena oculta.
            const mostrar = () => setListo(true);
            const tope = new Promise<void>((resolver) => setTimeout(resolver, 800));
            Promise.race([gl.compileAsync(scene, camera), tope]).then(mostrar, mostrar);
          }}
        >
          <Corona3D puntero={puntero} escala={ESCALA_BASE * (compacto ? 0.8 : 1)} animar={animar} />
        </Canvas>
      </div>
    </div>
  );
}
