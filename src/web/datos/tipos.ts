// Forma de los datos del panel tal como los entrega la API (/api/datos).
import type { Categoria, Etapa, TipoProyecto } from "../../compartido/modelo";

export { ETAPAS } from "../../compartido/modelo";
export type { Categoria, Etapa, TipoProyecto };

export interface Tarjeta {
  id: string;
  nombre: string;
  lugar: string | null;
  categoria: Categoria;
  etapa: string;
  nota: string | null;
  siguiente: string | null;
  /** Fecha ISO (AAAA-MM-DD). Si existe, el paso aparece solo en el calendario. */
  fechaSiguiente: string | null;
  enPausa: boolean;
  proyectoId: string | null;
}

export interface Proyecto {
  id: string;
  nombre: string;
  tipo: TipoProyecto;
  estado: string | null;
  lugar: string | null;
  demo: string | null;
  stack: string | null;
  repo: string | null;
  carpeta: string | null;
  /** Fecha ISO (AAAA-MM-DD) del último archivo modificado. */
  ultimaActividad: string | null;
}

export interface Tarea {
  id: string;
  titulo: string;
  contexto: string | null;
  hecha: boolean;
}

export interface Datos {
  ajustes: {
    zonaHoraria: string;
    /** Carpeta que contiene las de los proyectos; las rutas guardadas sin "/" inicial cuelgan de ella. */
    carpetaBase: string | null;
  };
  /** Fecha ISO de la última actualización de los datos. */
  actualizado: string | null;
  embudo: { listadas: number; sinWeb: number; demosCiclo: number; demosHechas: number; horasPorDemo: number } | null;
  tarifas: { landing: number; mantenimientoMes: number; pago: string } | null;
  tareasSemana: Tarea[];
  proyectos: Proyecto[];
  tarjetas: Tarjeta[];
}
