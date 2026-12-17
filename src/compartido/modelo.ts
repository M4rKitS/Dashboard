// Vocabulario común del panel: lo usan a la vez el Worker (API) y la web.

/** Columnas de Seguimiento, en el orden del trabajo. */
export const ETAPAS = ["Prospecto", "Contactado", "Propuesta", "Cliente", "En desarrollo", "Entregado"] as const;
export type Etapa = (typeof ETAPAS)[number];

export const CATEGORIAS = ["cercana", "fria"] as const;
export type Categoria = (typeof CATEGORIAS)[number];

export const TIPOS_PROYECTO = ["cliente", "prospecto", "propio"] as const;
export type TipoProyecto = (typeof TIPOS_PROYECTO)[number];

export const TIPOS_EVENTO = ["llamada", "reunion", "entrega", "demo", "otro"] as const;
export type TipoEvento = (typeof TIPOS_EVENTO)[number];

export const REPETICIONES = ["ninguna", "diaria", "semanal", "mensual"] as const;
export type Repeticion = (typeof REPETICIONES)[number];

/** Por dónde llegó un cliente o prospecto. */
export const CANALES = ["instagram", "recomendacion", "prospeccion", "web", "linkedin", "otro"] as const;
export type Canal = (typeof CANALES)[number];

/** Por qué dijo que no (o dejó de responder). Si una tarjeta tiene motivo, cuenta como rechazada. */
export const MOTIVOS_RECHAZO = ["precio", "sin-respuesta", "ya-tiene-web", "eligio-otro", "mal-momento", "no-encaja", "otro"] as const;
export type MotivoRechazo = (typeof MOTIVOS_RECHAZO)[number];

export const ESTADOS_LEAD = ["nuevo", "contactado", "interesado", "descartado"] as const;
export type EstadoLead = (typeof ESTADOS_LEAD)[number];

/** Etapa en la que un prospecto pasa a cliente: ya ha confirmado el proyecto para publicar. */
export const ETAPA_CLIENTE: Etapa = "Cliente";
