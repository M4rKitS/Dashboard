import { datos } from "../datos/cargar";
import type { Proyecto, Tarjeta } from "../datos/tipos";

/** Tarjeta del seguimiento vinculada a un proyecto, si la tiene. */
export function tarjetaDe(proyecto: Proyecto): Tarjeta | undefined {
  return datos.tarjetas.find((t) => t.proyectoId === proyecto.id);
}
