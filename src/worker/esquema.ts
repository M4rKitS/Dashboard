import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { CANALES, CATEGORIAS, MOTIVOS_RECHAZO, ESTADOS_LEAD, REPETICIONES, TIPOS_EVENTO, TIPOS_PROYECTO } from "../compartido/modelo";

// Solo información del negocio. Nada de datos bancarios, gastos del hogar ni credenciales.
// Para añadir una tabla nueva: se declara aquí, se genera la migración (npm run db:generar)
// y se aplica (npm run db:migrar).

export const proyectos = sqliteTable("proyectos", {
  id: text("id").primaryKey(),
  nombre: text("nombre").notNull(),
  tipo: text("tipo", { enum: TIPOS_PROYECTO }).notNull(),
  estado: text("estado"),
  lugar: text("lugar"),
  demo: text("demo"),
  stack: text("stack"),
  repo: text("repo"),
  carpeta: text("carpeta"),
  /** Tipo de negocio del prospecto (hostelería, clínica, taller…). */
  sector: text("sector"),
  ultimaActividad: text("ultima_actividad"),
});

export const tarjetas = sqliteTable("tarjetas", {
  id: text("id").primaryKey(),
  nombre: text("nombre").notNull(),
  lugar: text("lugar"),
  categoria: text("categoria", { enum: CATEGORIAS }).notNull(),
  etapa: text("etapa").notNull(),
  nota: text("nota"),
  siguiente: text("siguiente"),
  fechaSiguiente: text("fecha_siguiente"),
  enPausa: integer("en_pausa", { mode: "boolean" }).notNull().default(false),
  /** Por dónde llegó. Vacío hasta que lo apuntas. */
  canal: text("canal", { enum: CANALES }),
  /** Por qué dijo que no. Si tiene valor, la tarjeta cuenta como rechazada. */
  motivoRechazo: text("motivo_rechazo", { enum: MOTIVOS_RECHAZO }),
  proyectoId: text("proyecto_id").references(() => proyectos.id),
  /** Posición dentro de su columna. */
  orden: integer("orden").notNull().default(0),
});

export const tareas = sqliteTable("tareas", {
  id: text("id").primaryKey(),
  titulo: text("titulo").notNull(),
  contexto: text("contexto"),
  hecha: integer("hecha", { mode: "boolean" }).notNull().default(false),
  orden: integer("orden").notNull().default(0),
});

/** Ajustes y cifras sueltas del panel (zona horaria, embudo, tarifas…); el valor va en JSON. */
export const ajustes = sqliteTable("ajustes", {
  clave: text("clave").primaryKey(),
  valor: text("valor").notNull(),
});

/** Citas propias del calendario. Los siguientes pasos con fecha de las tarjetas se muestran aparte. */
export const eventos = sqliteTable("eventos", {
  id: text("id").primaryKey(),
  titulo: text("titulo").notNull(),
  /** Fecha ISO (AAAA-MM-DD). */
  fecha: text("fecha").notNull(),
  /** Horas HH:MM en la zona horaria de los ajustes; vacías si dura todo el día. */
  hora: text("hora"),
  horaFin: text("hora_fin"),
  tipo: text("tipo", { enum: TIPOS_EVENTO }).notNull().default("otro"),
  nota: text("nota"),
  proyectoId: text("proyecto_id").references(() => proyectos.id),
});

/** Anotaciones con fecha sobre un proyecto, cliente o prospecto. */
export const comentarios = sqliteTable("comentarios", {
  id: text("id").primaryKey(),
  proyectoId: text("proyecto_id")
    .notNull()
    .references(() => proyectos.id),
  texto: text("texto").notNull(),
  /** Fecha y hora ISO de cuando se escribió. */
  creadoEn: text("creado_en").notNull(),
});

/** Lista de prospección de instaladores (se carga desde el CSV con npm run db:leads). */
export const leads = sqliteTable("leads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  puntuacion: integer("puntuacion"),
  nombre: text("nombre").notNull(),
  telefono: text("telefono"),
  ciudad: text("ciudad"),
  provincia: text("provincia"),
  estadoWeb: text("estado_web"),
  web: text("web"),
  valoracion: real("valoracion"),
  resenas: integer("resenas"),
  sector: text("sector"),
  tipo: text("tipo"),
  cadena: text("cadena"),
  resumen: text("resumen"),
  anguloVenta: text("angulo_venta"),
  maps: text("maps"),
  /** Seguimiento propio del lead (no viene del CSV). */
  contacto: text("contacto", { enum: ESTADOS_LEAD }).notNull().default("nuevo"),
  notas: text("notas"),
});

/** Avisos con fecha, hora y repetición. Los avisos en pantalla llegan en la Fase 5. */
export const recordatorios = sqliteTable("recordatorios", {
  id: text("id").primaryKey(),
  titulo: text("titulo").notNull(),
  fecha: text("fecha").notNull(),
  hora: text("hora"),
  repeticion: text("repeticion", { enum: REPETICIONES }).notNull().default("ninguna"),
  hecho: integer("hecho", { mode: "boolean" }).notNull().default(false),
  nota: text("nota"),
  proyectoId: text("proyecto_id").references(() => proyectos.id),
});

/** Bloques de la sección Sistemas de Proyectos: lo que sostiene el negocio por detrás. */
export const sistemas = sqliteTable("sistemas", {
  id: text("id").primaryKey(),
  titulo: text("titulo").notNull(),
  contenido: text("contenido"),
  orden: integer("orden").notNull().default(0),
});

// Apartado Instagram. El contenido (piezas, tareas, estrategia…) vive en dashboard/instagram.json
// y lo lee el servidor. Aquí solo se guarda lo que marca Marcos, con los ids estables del JSON,
// para que actualizar el JSON no borre nada.
export const instagramTareas = sqliteTable("instagram_tareas", {
  /** Id de la tarea en el JSON. Las repetidas llevan la fecha detrás: «r-interaccion@2026-12-15». */
  tareaId: text("tarea_id").primaryKey(),
  hecha: integer("hecha", { mode: "boolean" }).notNull().default(false),
  actualizado: text("actualizado").notNull(),
});

export const instagramResultados = sqliteTable("instagram_resultados", {
  piezaId: text("pieza_id").primaryKey(),
  visualizaciones: integer("visualizaciones"),
  guardados: integer("guardados"),
  compartidos: integer("compartidos"),
  mensajes: integer("mensajes"),
  seguidores: integer("seguidores"),
  actualizado: text("actualizado").notNull(),
});

export const instagramDecisiones = sqliteTable("instagram_decisiones", {
  decisionId: text("decision_id").primaryKey(),
  respuesta: text("respuesta"),
  resuelta: integer("resuelta", { mode: "boolean" }).notNull().default(false),
  actualizado: text("actualizado").notNull(),
});
