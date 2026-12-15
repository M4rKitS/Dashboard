import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Datos } from "./tipos";

type Metodo = "POST" | "PATCH" | "PUT" | "DELETE";

interface Valor {
  datos: Datos;
  /** Crea, cambia o borra algo en el servidor y vuelve a cargar los datos. Devuelve false si falla. */
  guardar: (metodo: Metodo, url: string, cuerpo?: unknown) => Promise<boolean>;
  /** Crea algo y devuelve su identificador (null si falla). */
  crear: (url: string, cuerpo: unknown) => Promise<string | null>;
  /** Mueve una tarjeta de columna. Se ve al instante y se confirma en el servidor. */
  moverTarjeta: (id: string, etapa: string) => Promise<void>;
  marcarTarea: (id: string, hecha: boolean) => Promise<void>;
  /** Último fallo al guardar, para avisar al usuario. */
  aviso: string | null;
  cerrarAviso: () => void;
}

const Contexto = createContext<Valor | null>(null);

/** Llama a la API; si falla lanza un Error con el mensaje que mande el servidor. */
export async function llamar(metodo: Metodo | "GET", url: string, cuerpo?: unknown): Promise<Response> {
  const respuesta = await fetch(url, {
    method: metodo,
    headers: cuerpo === undefined ? undefined : { "Content-Type": "application/json" },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });
  if (!respuesta.ok) {
    const detalle = (await respuesta.json().catch(() => null)) as { error?: string } | null;
    throw new Error(detalle?.error ?? `Error ${respuesta.status}`);
  }
  return respuesta;
}

export function DatosProvider({ children }: { children: ReactNode }) {
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const hayDatos = useRef(false);

  const cargar = useCallback(async () => {
    try {
      setDatos((await (await llamar("GET", "/api/datos")).json()) as Datos);
      hayDatos.current = true;
      setError(false);
    } catch {
      // Un fallo al recargar con datos ya en pantalla no debe borrarlos.
      if (!hayDatos.current) setError(true);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const guardar = useCallback(
    async (metodo: Metodo, url: string, cuerpo?: unknown) => {
      try {
        await llamar(metodo, url, cuerpo);
        await cargar();
        return true;
      } catch (e) {
        setAviso(`No se pudo guardar: ${e instanceof Error ? e.message : "error desconocido"}.`);
        return false;
      }
    },
    [cargar],
  );

  const crear = useCallback(
    async (url: string, cuerpo: unknown) => {
      try {
        const { id } = (await (await llamar("POST", url, cuerpo)).json()) as { id?: string };
        await cargar();
        return id ?? null;
      } catch (e) {
        setAviso(`No se pudo guardar: ${e instanceof Error ? e.message : "error desconocido"}.`);
        return null;
      }
    },
    [cargar],
  );

  const moverTarjeta = useCallback(
    async (id: string, etapa: string) => {
      const antes = datos;
      // Cambio inmediato en pantalla; si el servidor lo rechaza se deshace.
      setDatos((d) => d && { ...d, tarjetas: d.tarjetas.map((t) => (t.id === id ? { ...t, etapa } : t)) });
      try {
        await llamar("PATCH", `/api/tarjetas/${encodeURIComponent(id)}`, { etapa });
        await cargar(); // trae también el cambio de cliente y el orden definitivo
      } catch {
        setDatos(antes);
        setAviso("No se pudo guardar el cambio. La tarjeta ha vuelto a su sitio.");
      }
    },
    [datos, cargar],
  );

  const marcarTarea = useCallback(
    async (id: string, hecha: boolean) => {
      const antes = datos;
      setDatos((d) => d && { ...d, tareasSemana: d.tareasSemana.map((t) => (t.id === id ? { ...t, hecha } : t)) });
      try {
        await llamar("PATCH", `/api/tareas/${encodeURIComponent(id)}`, { hecha });
      } catch {
        setDatos(antes);
        setAviso("No se pudo guardar la tarea.");
      }
    },
    [datos],
  );

  if (error) {
    return (
      <div className="estado-carga" role="alert">
        <p>No se pueden cargar los datos del panel.</p>
        <button type="button" className="boton" onClick={() => void cargar()}>
          Reintentar
        </button>
      </div>
    );
  }
  if (!datos) {
    return (
      <p className="estado-carga" role="status">
        Cargando el panel…
      </p>
    );
  }

  return (
    <Contexto.Provider value={{ datos, guardar, crear, moverTarjeta, marcarTarea, aviso, cerrarAviso: () => setAviso(null) }}>
      {children}
    </Contexto.Provider>
  );
}

export function useDatos(): Valor {
  const valor = useContext(Contexto);
  if (!valor) throw new Error("useDatos solo funciona dentro de DatosProvider");
  return valor;
}
