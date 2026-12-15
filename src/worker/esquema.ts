import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { CATEGORIAS, TIPOS_PROYECTO } from "../compartido/modelo";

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
