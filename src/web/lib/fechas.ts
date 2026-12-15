import { datos } from "../datos/cargar";

// Todas las fechas se muestran en la zona horaria configurada (por defecto Helsinki).
const zona = datos.ajustes.zonaHoraria;

/** "15 dic 2026" a partir de una fecha ISO (AAAA-MM-DD) o null. */
export function fechaCorta(iso: string | null): string | null {
  if (!iso) return null;
  const [a, m, d] = iso.split("-").map(Number);
  if (!a || !m || !d) return null;
  return new Intl.DateTimeFormat("es", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(a, m - 1, d)))
    .replace(/\./g, "");
}

/** "Diciembre 2026" para la fecha de hoy en la zona configurada. */
export function mesActual(ahora: Date = new Date()): string {
  const texto = new Intl.DateTimeFormat("es", { month: "long", year: "numeric", timeZone: zona }).format(ahora);
  return texto.charAt(0).toUpperCase() + texto.slice(1).replace(" de ", " ");
}

/** Fecha de hoy como AAAA-MM-DD en la zona configurada. */
export function hoyISO(ahora: Date = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: zona }).format(ahora);
}
