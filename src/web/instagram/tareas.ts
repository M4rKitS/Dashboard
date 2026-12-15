import { aMadrid, diaSemana, horaMadrid, sumarDias } from "./fechas";
import type { DatosInstagram, Pieza } from "./tipos";

/** Pieza con su fecha y hora ya pasadas a hora de España. */
export interface PiezaMadrid extends Pieza {
  cuando: { fecha: string | null; hora: string | null };
}

export interface TareaDia {
  /** Clave con la que se guarda la casilla. Las repetidas llevan la fecha: «r-interaccion@2026-12-15». */
  clave: string;
  texto: string;
  hora: string | null;
  fecha: string;
  opcional: boolean;
  repetida: boolean;
  piezaId: string | null;
}

export function piezasMadrid(datos: DatosInstagram): PiezaMadrid[] {
  return (datos.piezas ?? [])
    .filter((p) => p && typeof p.id === "string")
    .map((p) => ({ ...p, cuando: aMadrid(p.fecha, p.hora, p.zona) }))
    .sort((a, b) => `${a.cuando.fecha ?? "9999"} ${a.cuando.hora ?? "99:99"}`.localeCompare(`${b.cuando.fecha ?? "9999"} ${b.cuando.hora ?? "99:99"}`));
}

/** Todas las tareas con día concreto, ordenadas por fecha y hora. */
export function todasLasTareas(datos: DatosInstagram, piezas: PiezaMadrid[], desde: string, hasta: string): TareaDia[] {
  const lista: TareaDia[] = [];

  for (const p of piezas) {
    for (const t of p.tareas ?? []) {
      if (!t?.id) continue;
      const conv = aMadrid(t.fecha ?? p.fecha, t.hora ?? p.hora, p.zona);
      if (!conv.fecha) continue;
      lista.push({ clave: t.id, texto: t.texto, hora: conv.hora, fecha: conv.fecha, opcional: !!t.opcional, repetida: false, piezaId: p.id });
    }
  }
  for (const t of datos.otrasTareas ?? []) {
    if (!t?.id || !t.fecha) continue;
    lista.push({ clave: t.id, texto: t.texto, hora: t.hora ?? null, fecha: t.fecha, opcional: !!t.opcional, repetida: false, piezaId: null });
  }
  for (const r of datos.tareasRepetidas ?? []) {
    if (!r?.id || !Array.isArray(r.dias)) continue;
    for (let f = desde; f <= hasta; f = sumarDias(f, 1)) {
      if (r.dias.includes(diaSemana(f))) {
        lista.push({ clave: `${r.id}@${f}`, texto: r.texto, hora: r.hora ?? null, fecha: f, opcional: false, repetida: true, piezaId: null });
      }
    }
  }
  return lista.sort((a, b) => `${a.fecha} ${a.hora ?? "99:99"}`.localeCompare(`${b.fecha} ${b.hora ?? "99:99"}`));
}

/** La hora ya pasó hoy (para marcar las tareas que se están quedando atrás). */
export function yaPaso(t: TareaDia, hoy: string, ahora = new Date()): boolean {
  if (t.fecha < hoy) return true;
  return t.fecha === hoy && !!t.hora && t.hora < horaMadrid(ahora);
}
