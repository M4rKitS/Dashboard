import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { Hono } from "hono";
import { ESTADOS_LEAD } from "../../compartido/modelo";
import { leads } from "../esquema";
import type { Entorno } from "../tipos";
import { validar, type Reglas } from "../validar";

// Lista de prospección de instaladores. Se carga desde el CSV con npm run db:leads.
export const rutasLeads = new Hono<{ Bindings: Entorno }>();

const reglas: Reglas = {
  nombre: "texto!", puntuacion: "entero", telefono: "texto", ciudad: "texto", provincia: "texto",
  estadoWeb: "texto", web: "texto", valoracion: "numero", resenas: "entero", sector: "texto", tipo: "texto",
  cadena: "texto", resumen: "texto", anguloVenta: "texto", maps: "texto", contacto: ESTADOS_LEAD, notas: "texto",
};

rutasLeads.get("/api/leads", async (c) => {
  const filas = await drizzle(c.env.DB).select().from(leads).orderBy(desc(leads.puntuacion), desc(leads.resenas));
  return c.json(filas);
});

rutasLeads.post("/api/leads", async (c) => {
  const v = validar(await c.req.json().catch(() => null), reglas, true);
  if (typeof v === "string") return c.json({ error: v }, 400);
  const [fila] = await drizzle(c.env.DB).insert(leads).values(v as typeof leads.$inferInsert).returning({ id: leads.id });
  return c.json({ ok: true, id: fila?.id }, 201);
});

rutasLeads.patch("/api/leads/:id", async (c) => {
  const v = validar(await c.req.json().catch(() => null), reglas, false);
  if (typeof v === "string") return c.json({ error: v }, 400);
  if (Object.keys(v).length === 0) return c.json({ error: "No hay nada que cambiar" }, 400);
  const r = await drizzle(c.env.DB).update(leads).set(v).where(eq(leads.id, Number(c.req.param("id"))));
  return r.meta.changes === 0 ? c.json({ error: "Lead no encontrado" }, 404) : c.json({ ok: true });
});

rutasLeads.delete("/api/leads/:id", async (c) => {
  const r = await drizzle(c.env.DB).delete(leads).where(eq(leads.id, Number(c.req.param("id"))));
  return r.meta.changes === 0 ? c.json({ error: "Lead no encontrado" }, 404) : c.json({ ok: true });
});
