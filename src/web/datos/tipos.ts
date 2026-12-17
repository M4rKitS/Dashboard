// Forma de los datos del panel tal como los entrega la API (/api/datos).
import type { Canal, Categoria, EstadoLead, Etapa, MotivoRechazo, Repeticion, TipoEvento, TipoProyecto } from "../../compartido/modelo";

export { CANALES, ESTADOS_LEAD, ETAPAS, MOTIVOS_RECHAZO, REPETICIONES, TIPOS_EVENTO } from "../../compartido/modelo";
export type { Canal, Categoria, EstadoLead, Etapa, MotivoRechazo, Repeticion, TipoEvento, TipoProyecto };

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
  canal: Canal | null;
  motivoRechazo: MotivoRechazo | null;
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
  /** Tipo de negocio del prospecto. */
  sector: string | null;
  /** Fecha ISO (AAAA-MM-DD) del último archivo modificado. */
  ultimaActividad: string | null;
}

export interface Tarea {
  id: string;
  titulo: string;
  contexto: string | null;
  hecha: boolean;
}

export interface Evento {
  id: string;
  titulo: string;
  /** Fecha ISO (AAAA-MM-DD). */
  fecha: string;
  /** Horas HH:MM; vacías si dura todo el día. */
  hora: string | null;
  horaFin: string | null;
  tipo: TipoEvento;
  nota: string | null;
  proyectoId: string | null;
}

export interface Recordatorio {
  id: string;
  titulo: string;
  fecha: string;
  hora: string | null;
  repeticion: Repeticion;
  hecho: boolean;
  nota: string | null;
  proyectoId: string | null;
}

export interface Comentario {
  id: string;
  proyectoId: string;
  texto: string;
  /** Fecha y hora ISO de cuando se escribió. */
  creadoEn: string;
}

export interface Sistema {
  id: string;
  titulo: string;
  contenido: string | null;
}

export interface Lead {
  id: number;
  puntuacion: number | null;
  nombre: string;
  telefono: string | null;
  ciudad: string | null;
  provincia: string | null;
  estadoWeb: string | null;
  web: string | null;
  valoracion: number | null;
  resenas: number | null;
  sector: string | null;
  tipo: string | null;
  cadena: string | null;
  resumen: string | null;
  anguloVenta: string | null;
  maps: string | null;
  contacto: EstadoLead;
  notas: string | null;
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
  eventos: Evento[];
  recordatorios: Recordatorio[];
  comentarios: Comentario[];
  sistemas: Sistema[];
}
