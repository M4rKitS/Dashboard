import type { Datos } from "../datos/tipos";
import { CANALES, ESTADOS_LEAD, ETAPAS, MOTIVOS_RECHAZO, REPETICIONES, TIPOS_EVENTO } from "../datos/tipos";

// Listas de opciones de los formularios, con el texto que ve el usuario.
export const opcionesEtapa = ETAPAS.map((e) => ({ valor: e, texto: e }));

export const opcionesCategoria = [
  { valor: "cercana", texto: "Red cercana" },
  { valor: "fria", texto: "Prospección fría" },
];

export const opcionesTipoProyecto = [
  { valor: "cliente", texto: "Cliente" },
  { valor: "prospecto", texto: "Prospecto" },
  { valor: "propio", texto: "Proyecto propio" },
];

const textoCanal = {
  instagram: "Instagram", recomendacion: "Recomendación", prospeccion: "Prospección en frío", web: "Mi web", linkedin: "LinkedIn", otro: "Otro",
} as const;
export const nombreCanal = textoCanal;
export const opcionesCanal = [{ valor: "", texto: "Sin apuntar" }, ...CANALES.map((c) => ({ valor: c, texto: textoCanal[c] }))];

const textoMotivo = {
  precio: "Precio", "sin-respuesta": "Dejó de responder", "ya-tiene-web": "Ya tiene web", "eligio-otro": "Eligió a otro",
  "mal-momento": "Mal momento", "no-encaja": "No encaja", otro: "Otro",
} as const;
export const nombreMotivo = textoMotivo;
export const opcionesMotivo = [{ valor: "", texto: "Sin rechazo" }, ...MOTIVOS_RECHAZO.map((m) => ({ valor: m, texto: textoMotivo[m] }))];

const textoEvento = { llamada: "Llamada", reunion: "Reunión", entrega: "Entrega", demo: "Demo", otro: "Otro" } as const;
export const nombreEvento = textoEvento;
export const opcionesEvento = TIPOS_EVENTO.map((t) => ({ valor: t, texto: textoEvento[t] }));

const textoRepeticion = { ninguna: "No se repite", diaria: "Cada día", semanal: "Cada semana", mensual: "Cada mes" } as const;
export const nombreRepeticion = textoRepeticion;
export const opcionesRepeticion = REPETICIONES.map((r) => ({ valor: r, texto: textoRepeticion[r] }));

const textoLead = { nuevo: "Nuevo", contactado: "Contactado", interesado: "Interesado", descartado: "Descartado" } as const;
export const nombreLead = textoLead;
export const opcionesLead = ESTADOS_LEAD.map((e) => ({ valor: e, texto: textoLead[e] }));

const sectoresBase = [
  "Hostelería", "Comercio", "Salud y bienestar", "Belleza", "Servicios profesionales", "Educación",
  "Construcción y reformas", "Climatización", "Energía solar", "Cultura y ocio", "Alimentación",
];

/** Tipos de negocio para sugerir: los habituales más los que ya has usado. */
export const sugerenciasSector = (datos: Datos): string[] =>
  [...new Set([...sectoresBase, ...datos.proyectos.map((p) => p.sector).filter((s): s is string => !!s)])].sort((a, b) =>
    a.localeCompare(b, "es"),
  );

/** «Ninguno» más todos los proyectos, para elegir a cuál se refiere un evento o un aviso. */
export const opcionesProyecto = (datos: Datos) => [
  { valor: "", texto: "Ninguno" },
  ...datos.proyectos.map((p) => ({ valor: p.id, texto: p.nombre })),
];
