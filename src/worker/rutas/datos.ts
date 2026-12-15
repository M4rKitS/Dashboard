import { asc, eq, max } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { Hono } from "hono";
import { ETAPAS, ETAPA_CLIENTE, type Etapa } from "../../compartido/modelo";
import { ajustes, proyectos, tarjetas, tareas } from "../esquema";
import type { Entorno } from "../tipos";

export const rutasDatos = new Hono<{ Bindings: Entorno }>();

function leerJson<T>(texto: string | undefined): T | null {
  if (!texto) return null;
  try {
    return JSON.parse(texto) as T;
  } catch {
    return null;
  }
}

// Todo lo que pintan las vistas, en una sola respuesta.
rutasDatos.get("/api/datos", async (c) => {
  const db = drizzle(c.env.DB);
  const [listaProyectos, listaTarjetas, listaTareas, listaAjustes] = await Promise.all([
    db.select().from(proyectos),
    db.select().from(tarjetas).orderBy(asc(tarjetas.orden)),
    db.select().from(tareas).orderBy(asc(tareas.orden)),
    db.select().from(ajustes),
  ]);
  const ajuste = Object.fromEntries(listaAjustes.map((a) => [a.clave, a.valor]));

  return c.json({
    ajustes: {
      zonaHoraria: leerJson<string>(ajuste.zonaHoraria) ?? "Europe/Helsinki",
      carpetaBase: leerJson<string>(ajuste.carpetaBase),
    },
    actualizado: leerJson<string>(ajuste.actualizado),
    embudo: leerJson(ajuste.embudo),
    tarifas: leerJson(ajuste.tarifas),
    tareasSemana: listaTareas.map(({ orden: _orden, ...t }) => t),
    proyectos: listaProyectos,
    tarjetas: listaTarjetas.map(({ orden: _orden, ...t }) => t),
  });
});

// Mover una tarjeta a otra columna. Al entrar en "Cliente" su proyecto pasa a ser cliente.
rutasDatos.patch("/api/tarjetas/:id", async (c) => {
  const cuerpo = await c.req.json<{ etapa?: unknown }>().catch(() => ({ etapa: undefined }));
  const etapa = ETAPAS.find((e) => e === cuerpo.etapa) as Etapa | undefined;
  if (!etapa) return c.json({ error: "Etapa no válida" }, 400);

  const db = drizzle(c.env.DB);
  const id = c.req.param("id");
  const [tarjeta] = await db.select().from(tarjetas).where(eq(tarjetas.id, id));
  if (!tarjeta) return c.json({ error: "Tarjeta no encontrada" }, 404);

  // La tarjeta se coloca al final de la columna de destino.
  const [{ ultimo }] = (await db
    .select({ ultimo: max(tarjetas.orden) })
    .from(tarjetas)
    .where(eq(tarjetas.etapa, etapa))) as [{ ultimo: number | null }];

  const cambios = [db.update(tarjetas).set({ etapa, orden: (ultimo ?? -1) + 1 }).where(eq(tarjetas.id, id))] as const;
  if (etapa === ETAPA_CLIENTE && tarjeta.proyectoId) {
    await db.batch([...cambios, db.update(proyectos).set({ tipo: "cliente" }).where(eq(proyectos.id, tarjeta.proyectoId))]);
  } else {
    await db.batch([...cambios]);
  }
  return c.json({ ok: true });
});

// Marcar o desmarcar una tarea de la semana.
rutasDatos.patch("/api/tareas/:id", async (c) => {
  const cuerpo = await c.req.json<{ hecha?: unknown }>().catch(() => ({ hecha: undefined }));
  if (typeof cuerpo.hecha !== "boolean") return c.json({ error: "Valor no válido" }, 400);

  const db = drizzle(c.env.DB);
  const resultado = await db.update(tareas).set({ hecha: cuerpo.hecha }).where(eq(tareas.id, c.req.param("id")));
  return resultado.meta.changes === 0 ? c.json({ error: "Tarea no encontrada" }, 404) : c.json({ ok: true });
});
