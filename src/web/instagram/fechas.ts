// Todas las horas del apartado Instagram se muestran en hora de España (Europe/Madrid).
// Si una pieza trae otra zona, se convierte aquí.

export const ZONA = "Europe/Madrid";

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

function partes(zona: string, instante: number) {
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: zona,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(instante));
  const n = (t: string) => Number(p.find((x) => x.type === t)?.value ?? 0);
  return { a: n("year"), m: n("month"), d: n("day"), h: n("hour"), mi: n("minute"), s: n("second") };
}

const dosCifras = (n: number) => String(n).padStart(2, "0");

/** Convierte una fecha y hora de cualquier zona a hora de España. Sin hora, deja la fecha como está. */
export function aMadrid(fecha: string | null | undefined, hora: string | null | undefined, zona?: string | null) {
  if (!fecha) return { fecha: null, hora: hora ?? null };
  if (!hora || !zona || zona === ZONA) return { fecha, hora: hora ?? null };
  const [a, m, d] = fecha.split("-").map(Number);
  const [h, mi] = hora.split(":").map(Number);
  if (!a || !m || !d || h === undefined || mi === undefined) return { fecha, hora };
  const adivina = Date.UTC(a, m - 1, d, h, mi);
  const o = partes(zona, adivina);
  const desfase = Date.UTC(o.a, o.m - 1, o.d, o.h, o.mi, o.s) - adivina;
  const t = partes(ZONA, adivina - desfase);
  return { fecha: `${t.a}-${dosCifras(t.m)}-${dosCifras(t.d)}`, hora: `${dosCifras(t.h)}:${dosCifras(t.mi)}` };
}

export function hoyMadrid(ahora = new Date()): string {
  const t = partes(ZONA, ahora.getTime());
  return `${t.a}-${dosCifras(t.m)}-${dosCifras(t.d)}`;
}

export function horaMadrid(ahora = new Date()): string {
  const t = partes(ZONA, ahora.getTime());
  return `${dosCifras(t.h)}:${dosCifras(t.mi)}`;
}

function utc(fecha: string): Date {
  const [a, m, d] = fecha.split("-").map(Number);
  return new Date(Date.UTC(a ?? 1970, (m ?? 1) - 1, d ?? 1));
}

export function iso(d: Date): string {
  return `${d.getUTCFullYear()}-${dosCifras(d.getUTCMonth() + 1)}-${dosCifras(d.getUTCDate())}`;
}

export function sumarDias(fecha: string, dias: number): string {
  const d = utc(fecha);
  d.setUTCDate(d.getUTCDate() + dias);
  return iso(d);
}

/** 0 = domingo … 6 = sábado. */
export function diaSemana(fecha: string): number {
  return utc(fecha).getUTCDay();
}

export function lunesDe(fecha: string): string {
  const d = diaSemana(fecha);
  return sumarDias(fecha, d === 0 ? -6 : 1 - d);
}

export const nombreDia = (n: number) => DIAS[n] ?? "";
export const nombreMes = (n: number) => MESES[n] ?? "";

const mayus = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** «martes 15 de diciembre» */
export function fechaLarga(fecha: string): string {
  const d = utc(fecha);
  return `${nombreDia(d.getUTCDay())} ${d.getUTCDate()} de ${nombreMes(d.getUTCMonth())}`;
}

/** «mar 15 dic» */
export function fechaMuyCorta(fecha: string): string {
  const d = utc(fecha);
  return `${nombreDia(d.getUTCDay()).slice(0, 3)} ${d.getUTCDate()} ${nombreMes(d.getUTCMonth()).slice(0, 3)}`;
}

export function tituloMes(fecha: string): string {
  const d = utc(fecha);
  return `${mayus(nombreMes(d.getUTCMonth()))} ${d.getUTCFullYear()}`;
}

export const mayuscula = mayus;

/** Primer día del mes de una fecha. */
export function primeroDelMes(fecha: string): string {
  return `${fecha.slice(0, 7)}-01`;
}

export function sumarMeses(fecha: string, n: number): string {
  const d = utc(primeroDelMes(fecha));
  d.setUTCMonth(d.getUTCMonth() + n);
  return iso(d);
}

/** Fechas de la cuadrícula de un mes (de lunes a domingo, semanas completas). */
export function cuadriculaMes(fecha: string): string[] {
  const primero = primeroDelMes(fecha);
  const siguiente = sumarMeses(primero, 1);
  const inicio = lunesDe(primero);
  const fin = sumarDias(siguiente, -1);
  const dias: string[] = [];
  for (let f = inicio; ; f = sumarDias(f, 1)) {
    dias.push(f);
    if (f >= fin && diaSemana(f) === 0) break;
  }
  return dias;
}
