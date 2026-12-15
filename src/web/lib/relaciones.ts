import type { Proyecto, Tarjeta } from "../datos/tipos";

/** Tarjeta del seguimiento vinculada a un proyecto, si la tiene. */
export function tarjetaDe(proyecto: Proyecto, tarjetas: Tarjeta[]): Tarjeta | undefined {
  return tarjetas.find((t) => t.proyectoId === proyecto.id);
}
