import { drizzle } from "drizzle-orm/d1";
import { Hono } from "hono";
import { instagramDecisiones, instagramResultados, instagramTareas } from "../esquema";
import type { Entorno } from "../tipos";
import { validar } from "../validar";

// Lo que marca Marcos en el apartado Instagram: casillas, resultados y respuestas a las decisiones.
// El contenido en sí (piezas, tareas, estrategia…) lo lee el servidor desde dashboard/instagram.json
// (ver servidor/instagram.ts); aquí solo se guardan las marcas, con los ids estables del JSON.
export const rutasInstagram = new Hono<{ Bindings: Entorno }>();

const ID = /^[\w.@:-]{1,120}$/;
const ahora = () => new Date().toISOString();

rutasInstagram.get("/api/instagram/estado", async (c) => {
  const db = drizzle(c.env.DB);
  const [tareas, resultados, decisiones] = await Promise.all([
    db.select().from(instagramTareas),
    db.select().from(instagramResultados),
    db.select().from(instagramDecisiones),
  ]);
  return c.json({
    tareas: Object.fromEntries(tareas.map((t) => [t.tareaId, t.hecha])),
    resultados: Object.fromEntries(
      resultados.map((r) => [
        r.piezaId,
        {
          visualizaciones: r.visualizaciones,
          guardados: r.guardados,
          compartidos: r.compartidos,
          mensajes: r.mensajes,
          seguidores: r.seguidores,
        },
      ]),
    ),
    decisiones: Object.fromEntries(decisiones.map((d) => [d.decisionId, { respuesta: d.respuesta, resuelta: d.resuelta }])),
  });
});

rutasInstagram.put("/api/instagram/tareas/:id", async (c) => {
  const id = c.req.param("id");
  if (!ID.test(id)) return c.json({ error: "Id no válido" }, 400);
  const v = validar(await c.req.json().catch(() => null), { hecha: "booleano" }, false);
  if (typeof v === "string") return c.json({ error: v }, 400);
  if (typeof v.hecha !== "boolean") return c.json({ error: "Falta hecha" }, 400);
  const valores = { hecha: v.hecha, actualizado: ahora() };
  await drizzle(c.env.DB)
    .insert(instagramTareas)
    .values({ tareaId: id, ...valores })
    .onConflictDoUpdate({ target: instagramTareas.tareaId, set: valores });
  return c.json({ ok: true });
});

rutasInstagram.put("/api/instagram/resultados/:id", async (c) => {
  const id = c.req.param("id");
  if (!ID.test(id)) return c.json({ error: "Id no válido" }, 400);
  const v = validar(
    await c.req.json().catch(() => null),
    { visualizaciones: "entero", guardados: "entero", compartidos: "entero", mensajes: "entero", seguidores: "entero" },
    false,
  );
  if (typeof v === "string") return c.json({ error: v }, 400);
  for (const n of Object.values(v)) if (typeof n === "number" && n < 0) return c.json({ error: "No puede ser negativo" }, 400);
  const valores = { ...v, actualizado: ahora() } as Partial<typeof instagramResultados.$inferInsert>;
  await drizzle(c.env.DB)
    .insert(instagramResultados)
    .values({ piezaId: id, actualizado: ahora(), ...valores })
    .onConflictDoUpdate({ target: instagramResultados.piezaId, set: valores });
  return c.json({ ok: true });
});

rutasInstagram.put("/api/instagram/decisiones/:id", async (c) => {
  const id = c.req.param("id");
  if (!ID.test(id)) return c.json({ error: "Id no válido" }, 400);
  const v = validar(await c.req.json().catch(() => null), { respuesta: "texto", resuelta: "booleano" }, false);
  if (typeof v === "string") return c.json({ error: v }, 400);
  const valores = { ...v, actualizado: ahora() } as Partial<typeof instagramDecisiones.$inferInsert>;
  await drizzle(c.env.DB)
    .insert(instagramDecisiones)
    .values({ decisionId: id, actualizado: ahora(), ...valores })
    .onConflictDoUpdate({ target: instagramDecisiones.decisionId, set: valores });
  return c.json({ ok: true });
});
