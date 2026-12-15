import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Outlet } from "react-router";
import { llamar } from "../datos/DatosProvider";
import { hoyMadrid, sumarDias } from "./fechas";
import { piezasMadrid, todasLasTareas, type PiezaMadrid, type TareaDia } from "./tareas";
import type { DatosInstagram, EstadoMarcas, Resultados } from "./tipos";

type Carga =
  | { estado: "cargando" }
  | { estado: "ok" }
  | { estado: "sin-archivo" | "json-invalido"; mensaje: string; ruta: string };

interface Valor {
  carga: Carga;
  datos: DatosInstagram;
  /** Carpeta de Instagram en el Mac, para mostrar rutas completas. */
  carpeta: string;
  modificado: string | null;
  marcas: EstadoMarcas;
  piezas: PiezaMadrid[];
  hoy: string;
  /** Tareas desde una semana atrás hasta tres meses adelante. */
  tareas: TareaDia[];
  aviso: string | null;
  recargar: () => void;
  marcarTarea: (clave: string, hecha: boolean) => void;
  guardarResultados: (piezaId: string, campos: Partial<Resultados>) => Promise<boolean>;
  guardarDecision: (id: string, cambios: { respuesta?: string | null; resuelta?: boolean }) => void;
}

const VACIO: EstadoMarcas = { tareas: {}, resultados: {}, decisiones: {} };
const Contexto = createContext<Valor | null>(null);

export function useInstagram(): Valor {
  const v = useContext(Contexto);
  if (!v) throw new Error("useInstagram debe usarse dentro de InstagramProvider");
  return v;
}

interface RespuestaDatos {
  estado: "ok" | "sin-archivo" | "json-invalido";
  mensaje?: string;
  ruta?: string;
  modificado?: string;
  datos?: DatosInstagram;
  carpeta?: string;
}

/** Ruta del apartado: lee el JSON y las marcas, y las mantiene al día. */
export function InstagramProvider({ children }: { children?: ReactNode }) {
  const [carga, setCarga] = useState<Carga>({ estado: "cargando" });
  const [datos, setDatos] = useState<DatosInstagram>({});
  const [carpeta, setCarpeta] = useState("");
  const [modificado, setModificado] = useState<string | null>(null);
  const [marcas, setMarcas] = useState<EstadoMarcas>(VACIO);
  const [aviso, setAviso] = useState<string | null>(null);
  const [hoy, setHoy] = useState(() => hoyMadrid());
  const ultimo = useRef<string | null>(null);

  const cargar = useCallback(async () => {
    try {
      const [r, m] = await Promise.all([
        llamar("GET", "/api/instagram/datos").then((x) => x.json() as Promise<RespuestaDatos>),
        llamar("GET", "/api/instagram/estado").then((x) => x.json() as Promise<EstadoMarcas>),
      ]);
      setMarcas({ tareas: m.tareas ?? {}, resultados: m.resultados ?? {}, decisiones: m.decisiones ?? {} });
      setHoy(hoyMadrid());
      if (r.estado === "ok" && r.datos) {
        // Solo se vuelve a pintar si el archivo ha cambiado.
        if (ultimo.current !== r.modificado) {
          ultimo.current = r.modificado ?? null;
          setDatos(r.datos);
          setModificado(r.modificado ?? null);
        }
        setCarpeta(r.carpeta ?? "");
        setCarga({ estado: "ok" });
      } else {
        ultimo.current = null;
        setCarga({ estado: r.estado === "ok" ? "sin-archivo" : r.estado, mensaje: r.mensaje ?? "", ruta: r.ruta ?? "" });
      }
    } catch {
      setCarga((c) => (c.estado === "ok" ? c : { estado: "sin-archivo", mensaje: "No puedo hablar con el panel.", ruta: "" }));
    }
  }, []);

  // Carga al entrar, al volver a la pestaña y cada 20 segundos: si el otro chat cambia el JSON, se ve solo.
  useEffect(() => {
    void cargar();
    const cada = setInterval(() => {
      if (document.visibilityState === "visible") void cargar();
    }, 20000);
    const alVolver = () => document.visibilityState === "visible" && void cargar();
    document.addEventListener("visibilitychange", alVolver);
    window.addEventListener("focus", alVolver);
    return () => {
      clearInterval(cada);
      document.removeEventListener("visibilitychange", alVolver);
      window.removeEventListener("focus", alVolver);
    };
  }, [cargar]);

  const fallo = useCallback((texto: string) => {
    setAviso(texto);
    setTimeout(() => setAviso((a) => (a === texto ? null : a)), 6000);
  }, []);

  const marcarTarea = useCallback(
    (clave: string, hecha: boolean) => {
      setMarcas((m) => ({ ...m, tareas: { ...m.tareas, [clave]: hecha } }));
      llamar("PUT", `/api/instagram/tareas/${encodeURIComponent(clave)}`, { hecha }).catch(() => {
        setMarcas((m) => ({ ...m, tareas: { ...m.tareas, [clave]: !hecha } }));
        fallo("No he podido guardar la casilla. Inténtalo otra vez.");
      });
    },
    [fallo],
  );

  const guardarResultados = useCallback(
    async (piezaId: string, campos: Partial<Resultados>) => {
      try {
        await llamar("PUT", `/api/instagram/resultados/${encodeURIComponent(piezaId)}`, campos);
        setMarcas((m) => {
          const antes = m.resultados[piezaId] ?? { visualizaciones: null, guardados: null, compartidos: null, mensajes: null, seguidores: null };
          return { ...m, resultados: { ...m.resultados, [piezaId]: { ...antes, ...campos } } };
        });
        return true;
      } catch {
        fallo("No he podido guardar los resultados. Inténtalo otra vez.");
        return false;
      }
    },
    [fallo],
  );

  const guardarDecision = useCallback(
    (id: string, cambios: { respuesta?: string | null; resuelta?: boolean }) => {
      const antes = marcas.decisiones[id] ?? { respuesta: null, resuelta: false };
      setMarcas((m) => ({ ...m, decisiones: { ...m.decisiones, [id]: { ...antes, ...cambios } } }));
      llamar("PUT", `/api/instagram/decisiones/${encodeURIComponent(id)}`, cambios).catch(() => {
        setMarcas((m) => ({ ...m, decisiones: { ...m.decisiones, [id]: antes } }));
        fallo("No he podido guardar tu decisión. Inténtalo otra vez.");
      });
    },
    [marcas.decisiones, fallo],
  );

  const piezas = useMemo(() => piezasMadrid(datos), [datos]);
  const tareas = useMemo(() => todasLasTareas(datos, piezas, sumarDias(hoy, -14), sumarDias(hoy, 90)), [datos, piezas, hoy]);

  const valor: Valor = {
    carga, datos, carpeta, modificado, marcas, piezas, hoy, tareas, aviso,
    recargar: () => void cargar(),
    marcarTarea, guardarResultados, guardarDecision,
  };

  return (
    <Contexto.Provider value={valor}>
      {children ?? <Outlet />}
      {aviso && (
        <p role="alert" className="aviso-error ig-aviso">
          {aviso}
        </p>
      )}
    </Contexto.Provider>
  );
}
