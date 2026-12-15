// Formato de dashboard/instagram.json. Se documenta en docs/instagram-json.md.
// El JSON lo actualiza otro chat cada domingo, así que todo lo que no sea el id es opcional:
// si falta un dato, el panel muestra «Pendiente» en vez de romperse.

export type Formato = "reel" | "carrusel" | "historias";
export const ESTADOS = ["idea", "en preparación", "por revisar", "aprobado", "programado", "publicado"] as const;
export type EstadoPieza = (typeof ESTADOS)[number];

export interface Tarea {
  id: string;
  texto: string;
  /** Hora de España. Si falta, se usa la de la pieza. */
  hora?: string | null;
  /** Si falta, se usa la fecha de la pieza. */
  fecha?: string | null;
  opcional?: boolean;
}

export interface Pegatina {
  tipo: string;
  pregunta?: string;
  opciones?: string[];
  /** Posición (empezando en 0) de la respuesta correcta en un cuestionario. */
  correcta?: number;
  donde?: string;
}

export interface Historia {
  archivo: string;
  ruta: string;
  descripcion?: string;
  pegatina?: Pegatina;
}

export interface Pieza {
  id: string;
  semana?: string | null;
  fecha?: string | null;
  hora?: string | null;
  zona?: string | null;
  formato?: Formato | null;
  idioma?: "es" | "en" | null;
  tipo?: string | null;
  titulo?: string | null;
  gancho?: string | null;
  estado?: string | null;
  /** "programada": sale sola a su hora. "manual": la subes tú. */
  publicacion?: "programada" | "manual" | null;
  carpeta?: string | null;
  texto?: string | null;
  instrucciones?: string[];
  archivos?: { video?: string; imagenes?: string[] };
  historias?: Historia[];
  compartir?: { que?: string; texto?: string };
  tareas?: Tarea[];
  notas?: string | null;
  fuente?: string | null;
}

export interface Semana {
  id: string;
  desde?: string;
  hasta?: string;
  titulo?: string;
  estado?: string;
  nota?: string;
}

export interface TareaRepetida {
  id: string;
  /** 0 = domingo … 6 = sábado. */
  dias: number[];
  hora?: string | null;
  texto: string;
}

export interface FilaRutina {
  id: string;
  cuando: string;
  tu?: string;
  claude?: string;
}

export interface Estrategia {
  objetivo?: string;
  publico?: string;
  idiomas?: string[];
  tono?: { resumen?: string; pendiente?: string[] };
  tipos?: string[];
  ritmo?: string;
  interaccion?: { cuando?: string; reparto?: string[]; pendiente?: string[] };
  limites?: string[];
  pruebas?: string[];
  enlace?: string;
}

export interface Destacada {
  id: string;
  nombre: string;
  contenido?: string;
  portada?: string;
  estado?: string;
  cuando?: string;
  fecha?: string;
}

export interface Decision {
  id: string;
  pregunta: string;
  para?: string | null;
  antes?: string;
  opciones?: string[] | null;
  nota?: string;
}

export interface DatosInstagram {
  version?: number;
  cuenta?: string;
  actualizado?: string;
  zona?: string;
  semanas?: Semana[];
  piezas?: Pieza[];
  otrasTareas?: Tarea[];
  tareasRepetidas?: TareaRepetida[];
  rutina?: FilaRutina[];
  estrategia?: Estrategia;
  destacadas?: { lista?: Destacada[]; comoCrear?: string[]; aviso?: string };
  decisiones?: Decision[];
}

export interface Resultados {
  visualizaciones: number | null;
  guardados: number | null;
  compartidos: number | null;
  mensajes: number | null;
  seguidores: number | null;
}

/** Lo que marca Marcos (se guarda en la base de datos del panel, no en el JSON). */
export interface EstadoMarcas {
  tareas: Record<string, boolean>;
  resultados: Record<string, Resultados>;
  decisiones: Record<string, { respuesta: string | null; resuelta: boolean }>;
}
