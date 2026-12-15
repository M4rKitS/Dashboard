// Forma de los datos del panel. En la Fase 2 estos mismos tipos saldrán de D1.

export const ETAPAS = ["Prospecto", "Contactado", "Propuesta", "En desarrollo", "Entregado"] as const;
export type Etapa = (typeof ETAPAS)[number];

export type Categoria = "cercana" | "fria";
export type TipoProyecto = "cliente" | "prospecto" | "propio";

export interface Tarjeta {
  id: string;
  nombre: string;
  lugar: string | null;
  categoria: Categoria;
  etapa: Etapa;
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
  ajustes: { zonaHoraria: string };
  /** Fecha ISO de la última actualización de los datos. */
  actualizado: string | null;
  embudo: { listadas: number; sinWeb: number; demosCiclo: number; demosHechas: number; horasPorDemo: number } | null;
  tarifas: { landing: number; mantenimientoMes: number; pago: string } | null;
  tareasSemana: Tarea[];
  proyectos: Proyecto[];
  tarjetas: Tarjeta[];
}
