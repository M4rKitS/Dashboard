import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { Hono } from "hono";
import { REPETICIONES, TIPOS_EVENTO, TIPOS_PROYECTO } from "../../compartido/modelo";
import { ajustes, comentarios, eventos, proyectos, recordatorios, sistemas, tarjetas, tareas } from "../esquema";
import type { Entorno } from "../tipos";
import { validar, type Reglas } from "../validar";

// Altas, cambios y bajas de todo lo demás que se ve en el panel.
// Las tarjetas del seguimiento viven en ./datos.ts.
export const rutasEdicion = new Hono<{ Bindings: Entorno }>();

const nuevoId = () => crypto.randomUUID().slice(0, 12);

type Db = ReturnType<typeof drizzle>;

/** Operaciones que borran un proyecto con todo lo que cuelga de él. Las citas y avisos se conservan sin proyecto. */
export function bajaDeProyecto(db: Db, id: string) {
  return [
    db.delete(comentarios).where(eq(comentarios.proyectoId, id)),
    db.update(eventos).set({ proyectoId: null }).where(eq(eventos.proyectoId, id)),
    db.update(recordatorios).set({ proyectoId: null }).where(eq(recordatorios.proyectoId, id)),
    db.delete(tarjetas).where(eq(tarjetas.proyectoId, id)),
    db.delete(proyectos).where(eq(proyectos.id, id)),
  ] as const;
}

// ---- Proyectos ----
const reglasProyecto: Reglas = {
  nombre: "texto!", tipo: TIPOS_PROYECTO, estado: "texto", lugar: "texto", demo: "texto",
  stack: "texto", repo: "texto", carpeta: "texto", sector: "texto", ultimaActividad: "fecha",
};

rutasEdicion.post("/api/proyectos", async (c) => {
  const v = validar(await c.req.json().catch(() => null), reglasProyecto, true);
  if (typeof v === "string") return c.json({ error: v }, 400);
  const id = `${String(v.nombre).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "proyecto"}-${nuevoId().slice(0, 6)}`;
  await drizzle(c.env.DB).insert(proyectos).values({ tipo: "prospecto", ...v, id } as typeof proyectos.$inferInsert);
  return c.json({ ok: true, id }, 201);
});

rutasEdicion.patch("/api/proyectos/:id", async (c) => {
  const v = validar(await c.req.json().catch(() => null), reglasProyecto, false);
  if (typeof v === "string") return c.json({ error: v }, 400);
  if (Object.keys(v).length === 0) return c.json({ error: "No hay nada que cambiar" }, 400);
  const db = drizzle(c.env.DB);
  const id = c.req.param("id");
  const [actual] = await db.select({ id: proyectos.id }).from(proyectos).where(eq(proyectos.id, id));
  if (!actual) return c.json({ error: "Proyecto no encontrado" }, 404);
  await db.update(proyectos).set(v).where(eq(proyectos.id, id));
  // El nombre y el lugar se muestran también en la tarjeta del seguimiento.
  const enTarjeta: { nombre?: string; lugar?: string | null } = {};
  if ("nombre" in v) enTarjeta.nombre = v.nombre as string;
  if ("lugar" in v) enTarjeta.lugar = v.lugar as string | null;
  if (Object.keys(enTarjeta).length > 0) await db.update(tarjetas).set(enTarjeta).where(eq(tarjetas.proyectoId, id));
  return c.json({ ok: true });
});

rutasEdicion.delete("/api/proyectos/:id", async (c) => {
  const db = drizzle(c.env.DB);
  const id = c.req.param("id");
  const [actual] = await db.select({ id: proyectos.id }).from(proyectos).where(eq(proyectos.id, id));
  if (!actual) return c.json({ error: "Proyecto no encontrado" }, 404);
  await db.batch([...bajaDeProyecto(db, id)]);
  return c.json({ ok: true });
});

// ---- Tareas de la semana ----
const reglasTarea: Reglas = { titulo: "texto!", contexto: "texto", hecha: "booleano" };

rutasEdicion.post("/api/tareas", async (c) => {
  const v = validar(await c.req.json().catch(() => null), reglasTarea, true);
  if (typeof v === "string") return c.json({ error: v }, 400);
  const db = drizzle(c.env.DB);
  const ultima = (await db.select({ orden: tareas.orden }).from(tareas).orderBy(desc(tareas.orden)).limit(1))[0]?.orden ?? -1;
  const id = nuevoId();
  await db.insert(tareas).values({ ...v, id, orden: ultima + 1 } as typeof tareas.$inferInsert);
  return c.json({ ok: true, id }, 201);
});

rutasEdicion.patch("/api/tareas/:id", async (c) => {
  const v = validar(await c.req.json().catch(() => null), reglasTarea, false);
  if (typeof v === "string") return c.json({ error: v }, 400);
  if (Object.keys(v).length === 0) return c.json({ error: "No hay nada que cambiar" }, 400);
  const r = await drizzle(c.env.DB).update(tareas).set(v).where(eq(tareas.id, c.req.param("id")));
  return r.meta.changes === 0 ? c.json({ error: "Tarea no encontrada" }, 404) : c.json({ ok: true });
});

rutasEdicion.delete("/api/tareas/:id", async (c) => {
  const r = await drizzle(c.env.DB).delete(tareas).where(eq(tareas.id, c.req.param("id")));
  return r.meta.changes === 0 ? c.json({ error: "Tarea no encontrada" }, 404) : c.json({ ok: true });
});

// ---- Eventos del calendario ----
const reglasEvento: Reglas = {
  titulo: "texto!", fecha: "fecha!", hora: "hora", horaFin: "hora", tipo: TIPOS_EVENTO, nota: "texto", proyectoId: "texto",
};

rutasEdicion.post("/api/eventos", async (c) => {
  const v = validar(await c.req.json().catch(() => null), reglasEvento, true);
  if (typeof v === "string") return c.json({ error: v }, 400);
  const id = nuevoId();
  await drizzle(c.env.DB).insert(eventos).values({ ...v, id } as typeof eventos.$inferInsert);
  return c.json({ ok: true, id }, 201);
});

rutasEdicion.patch("/api/eventos/:id", async (c) => {
  const v = validar(await c.req.json().catch(() => null), reglasEvento, false);
  if (typeof v === "string") return c.json({ error: v }, 400);
  if (Object.keys(v).length === 0) return c.json({ error: "No hay nada que cambiar" }, 400);
  const r = await drizzle(c.env.DB).update(eventos).set(v).where(eq(eventos.id, c.req.param("id")));
  return r.meta.changes === 0 ? c.json({ error: "Evento no encontrado" }, 404) : c.json({ ok: true });
});

rutasEdicion.delete("/api/eventos/:id", async (c) => {
  const r = await drizzle(c.env.DB).delete(eventos).where(eq(eventos.id, c.req.param("id")));
  return r.meta.changes === 0 ? c.json({ error: "Evento no encontrado" }, 404) : c.json({ ok: true });
});

// ---- Recordatorios ----
const reglasRecordatorio: Reglas = {
  titulo: "texto!", fecha: "fecha!", hora: "hora", repeticion: REPETICIONES, hecho: "booleano", nota: "texto", proyectoId: "texto",
};

rutasEdicion.post("/api/recordatorios", async (c) => {
  const v = validar(await c.req.json().catch(() => null), reglasRecordatorio, true);
  if (typeof v === "string") return c.json({ error: v }, 400);
  const id = nuevoId();
  await drizzle(c.env.DB).insert(recordatorios).values({ ...v, id } as typeof recordatorios.$inferInsert);
  return c.json({ ok: true, id }, 201);
});

rutasEdicion.patch("/api/recordatorios/:id", async (c) => {
  const v = validar(await c.req.json().catch(() => null), reglasRecordatorio, false);
  if (typeof v === "string") return c.json({ error: v }, 400);
  if (Object.keys(v).length === 0) return c.json({ error: "No hay nada que cambiar" }, 400);
  const r = await drizzle(c.env.DB).update(recordatorios).set(v).where(eq(recordatorios.id, c.req.param("id")));
  return r.meta.changes === 0 ? c.json({ error: "Recordatorio no encontrado" }, 404) : c.json({ ok: true });
});

rutasEdicion.delete("/api/recordatorios/:id", async (c) => {
  const r = await drizzle(c.env.DB).delete(recordatorios).where(eq(recordatorios.id, c.req.param("id")));
  return r.meta.changes === 0 ? c.json({ error: "Recordatorio no encontrado" }, 404) : c.json({ ok: true });
});

// ---- Comentarios de un proyecto ----
rutasEdicion.post("/api/comentarios", async (c) => {
  const v = validar(await c.req.json().catch(() => null), { proyectoId: "texto!", texto: "texto!" }, true);
  if (typeof v === "string") return c.json({ error: v }, 400);
  const db = drizzle(c.env.DB);
  const [proyecto] = await db.select({ id: proyectos.id }).from(proyectos).where(eq(proyectos.id, v.proyectoId as string));
  if (!proyecto) return c.json({ error: "Proyecto no encontrado" }, 404);
  const id = nuevoId();
  await db.insert(comentarios).values({ ...v, id, creadoEn: new Date().toISOString() } as typeof comentarios.$inferInsert);
  return c.json({ ok: true, id }, 201);
});

rutasEdicion.patch("/api/comentarios/:id", async (c) => {
  const v = validar(await c.req.json().catch(() => null), { texto: "texto!" }, true);
  if (typeof v === "string") return c.json({ error: v }, 400);
  const r = await drizzle(c.env.DB).update(comentarios).set(v).where(eq(comentarios.id, c.req.param("id")));
  return r.meta.changes === 0 ? c.json({ error: "Comentario no encontrado" }, 404) : c.json({ ok: true });
});

rutasEdicion.delete("/api/comentarios/:id", async (c) => {
  const r = await drizzle(c.env.DB).delete(comentarios).where(eq(comentarios.id, c.req.param("id")));
  return r.meta.changes === 0 ? c.json({ error: "Comentario no encontrado" }, 404) : c.json({ ok: true });
});

// ---- Sistemas (bloques de texto libres en Proyectos) ----
const reglasSistema: Reglas = { titulo: "texto!", contenido: "texto" };

rutasEdicion.post("/api/sistemas", async (c) => {
  const v = validar(await c.req.json().catch(() => null), reglasSistema, true);
  if (typeof v === "string") return c.json({ error: v }, 400);
  const db = drizzle(c.env.DB);
  const ultimo = (await db.select({ orden: sistemas.orden }).from(sistemas).orderBy(desc(sistemas.orden)).limit(1))[0]?.orden ?? -1;
  const id = nuevoId();
  await db.insert(sistemas).values({ ...v, id, orden: ultimo + 1 } as typeof sistemas.$inferInsert);
  return c.json({ ok: true, id }, 201);
});

rutasEdicion.patch("/api/sistemas/:id", async (c) => {
  const v = validar(await c.req.json().catch(() => null), reglasSistema, false);
  if (typeof v === "string") return c.json({ error: v }, 400);
  if (Object.keys(v).length === 0) return c.json({ error: "No hay nada que cambiar" }, 400);
  const r = await drizzle(c.env.DB).update(sistemas).set(v).where(eq(sistemas.id, c.req.param("id")));
  return r.meta.changes === 0 ? c.json({ error: "Bloque no encontrado" }, 404) : c.json({ ok: true });
});

rutasEdicion.delete("/api/sistemas/:id", async (c) => {
  const r = await drizzle(c.env.DB).delete(sistemas).where(eq(sistemas.id, c.req.param("id")));
  return r.meta.changes === 0 ? c.json({ error: "Bloque no encontrado" }, 404) : c.json({ ok: true });
});

// ---- Ajustes y cifras sueltas: embudo, tarifas, zona horaria y carpeta base ----
const objetos: Record<string, Reglas> = {
  embudo: { listadas: "entero!", sinWeb: "entero!", demosCiclo: "entero!", demosHechas: "entero!", horasPorDemo: "numero!" },
  tarifas: { landing: "numero!", mantenimientoMes: "numero!", pago: "texto" },
};

rutasEdicion.put("/api/ajustes/:clave", async (c) => {
  const clave = c.req.param("clave");
  const cuerpo = await c.req.json().catch(() => null);
  let valor: unknown;
  if (clave in objetos) {
    const v = validar(cuerpo, objetos[clave] as Reglas, true);
    if (typeof v === "string") return c.json({ error: v }, 400);
    valor = v;
  } else if (clave === "zonaHoraria" || clave === "carpetaBase") {
    const v = validar(cuerpo, { valor: "texto!" }, true);
    if (typeof v === "string") return c.json({ error: v }, 400);
    if (clave === "zonaHoraria") {
      try {
        new Intl.DateTimeFormat("es", { timeZone: v.valor as string });
      } catch {
        return c.json({ error: "Zona horaria no válida" }, 400);
      }
    }
    valor = v.valor;
  } else return c.json({ error: "Ajuste desconocido" }, 404);

  const db = drizzle(c.env.DB);
  await db
    .insert(ajustes)
    .values({ clave, valor: JSON.stringify(valor) })
    .onConflictDoUpdate({ target: ajustes.clave, set: { valor: JSON.stringify(valor) } });
  return c.json({ ok: true });
});

