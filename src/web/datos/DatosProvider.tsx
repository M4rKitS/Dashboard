import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Datos } from "./tipos";

interface Valor {
  datos: Datos;
  /** Mueve una tarjeta de columna. Se ve al instante y se confirma en el servidor. */
  moverTarjeta: (id: string, etapa: string) => Promise<void>;
  marcarTarea: (id: string, hecha: boolean) => Promise<void>;
  /** Último fallo al guardar, para avisar al usuario. */
  aviso: string | null;
  cerrarAviso: () => void;
}

const Contexto = createContext<Valor | null>(null);

async function pedir(url: string, init?: RequestInit): Promise<Response> {
  const respuesta = await fetch(url, init);
  if (!respuesta.ok) throw new Error(`${respuesta.status}`);
  return respuesta;
}

const enviar = (url: string, cuerpo: unknown) =>
  pedir(url, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) });

export function DatosProvider({ children }: { children: ReactNode }) {
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setError(false);
    try {
      setDatos((await (await pedir("/api/datos")).json()) as Datos);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const moverTarjeta = useCallback(
    async (id: string, etapa: string) => {
      const antes = datos;
      // Cambio inmediato en pantalla; si el servidor lo rechaza se deshace.
      setDatos((d) => d && { ...d, tarjetas: d.tarjetas.map((t) => (t.id === id ? { ...t, etapa } : t)) });
      try {
        await enviar(`/api/tarjetas/${encodeURIComponent(id)}`, { etapa });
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
        await enviar(`/api/tareas/${encodeURIComponent(id)}`, { hecha });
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
    <Contexto.Provider value={{ datos, moverTarjeta, marcarTarea, aviso, cerrarAviso: () => setAviso(null) }}>
      {children}
    </Contexto.Provider>
  );
}

export function useDatos(): Valor {
  const valor = useContext(Contexto);
  if (!valor) throw new Error("useDatos solo funciona dentro de DatosProvider");
  return valor;
}
