// Vocabulario común del panel: lo usan a la vez el Worker (API) y la web.

/** Columnas de Seguimiento, en el orden del trabajo. */
export const ETAPAS = ["Prospecto", "Contactado", "Propuesta", "Cliente", "En desarrollo", "Entregado"] as const;
export type Etapa = (typeof ETAPAS)[number];

export const CATEGORIAS = ["cercana", "fria"] as const;
export type Categoria = (typeof CATEGORIAS)[number];

export const TIPOS_PROYECTO = ["cliente", "prospecto", "propio"] as const;
export type TipoProyecto = (typeof TIPOS_PROYECTO)[number];

/** Etapa en la que un prospecto pasa a cliente: ya ha confirmado el proyecto para publicar. */
export const ETAPA_CLIENTE: Etapa = "Cliente";
