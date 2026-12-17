import { asc, desc, eq, max } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { Hono } from "hono";
import { CANALES, CATEGORIAS, ETAPAS, ETAPA_CLIENTE, MOTIVOS_RECHAZO, type Etapa } from "../../compartido/modelo";
import { ajustes, comentarios, eventos, proyectos, recordatorios, sistemas, tarjetas, tareas } from "../esquema";
import { bajaDeProyecto } from "./edicion";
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
  const [listaProyectos, listaTarjetas, listaTareas, listaAjustes, listaEventos, listaRecordatorios, listaComentarios, listaSistemas] =
    await Promise.all([
      db.select().from(proyectos),
      db.select().from(tarjetas).orderBy(asc(tarjetas.orden)),
      db.select().from(tareas).orderBy(asc(tareas.orden)),
      db.select().from(ajustes),
      db.select().from(eventos).orderBy(asc(eventos.fecha), asc(eventos.hora)),
      db.select().from(recordatorios).orderBy(asc(recordatorios.fecha), asc(recordatorios.hora)),
      db.select().from(comentarios).orderBy(desc(comentarios.creadoEn)),
      db.select().from(sistemas).orderBy(asc(sistemas.orden)),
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
    eventos: listaEventos,
    recordatorios: listaRecordatorios,
    comentarios: listaComentarios,
    sistemas: listaSistemas.map(({ orden: _orden, ...x }) => x),
  });
});

// ---- Tarjetas: crear, editar (incluida la columna) y borrar ----

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

/** Texto recortado; vacío pasa a null. Devuelve undefined si no es texto válido. */
function texto(valor: unknown, maximo = 500): string | null | undefined {
  if (valor === null) return null;
  if (typeof valor !== "string") return undefined;
  const limpio = valor.trim();
  return limpio.length > maximo ? undefined : limpio || null;
}

function nombreDeArchivo(nombre: string): string {
  const base = nombre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return base || "proyecto";
}

interface CamposTarjeta {
  nombre?: string;
  lugar?: string | null;
  categoria?: (typeof CATEGORIAS)[number];
  etapa?: Etapa;
  nota?: string | null;
  siguiente?: string | null;
  fechaSiguiente?: string | null;
  enPausa?: boolean;
  canal?: (typeof CANALES)[number] | null;
  motivoRechazo?: (typeof MOTIVOS_RECHAZO)[number] | null;
}
interface CamposProyecto {
  carpeta?: string | null;
  repo?: string | null;
  stack?: string | null;
  demo?: string | null;
  estado?: string | null;
  sector?: string | null;
}

/** Valida el cuerpo recibido. Devuelve los campos buenos o un mensaje de error. */
function leerCampos(cuerpo: Record<string, unknown>): { tarjeta: CamposTarjeta; proyecto: CamposProyecto } | string {
  const tarjeta: CamposTarjeta = {};
  const proyecto: CamposProyecto = {};

  if ("nombre" in cuerpo) {
    const nombre = texto(cuerpo.nombre, 120);
    if (!nombre) return "El nombre es obligatorio";
    tarjeta.nombre = nombre;
  }
  for (const campo of ["lugar", "nota", "siguiente"] as const) {
    if (!(campo in cuerpo)) continue;
    const valor = texto(cuerpo[campo]);
    if (valor === undefined) return `Valor no válido en ${campo}`;
    tarjeta[campo] = valor;
  }
  if ("categoria" in cuerpo) {
    const categoria = CATEGORIAS.find((c) => c === cuerpo.categoria);
    if (!categoria) return "Categoría no válida";
    tarjeta.categoria = categoria;
  }
  if ("etapa" in cuerpo) {
    const etapa = ETAPAS.find((e) => e === cuerpo.etapa);
    if (!etapa) return "Etapa no válida";
    tarjeta.etapa = etapa;
  }
  if ("fechaSiguiente" in cuerpo) {
    const fecha = texto(cuerpo.fechaSiguiente, 10);
    if (fecha === undefined || (fecha !== null && !FECHA.test(fecha))) return "Fecha no válida";
    tarjeta.fechaSiguiente = fecha;
  }
  if ("enPausa" in cuerpo) {
    if (typeof cuerpo.enPausa !== "boolean") return "Valor no válido en enPausa";
    tarjeta.enPausa = cuerpo.enPausa;
  }

  // Canal y motivo: uno de la lista, o vacío para quitarlo.
  if ("canal" in cuerpo) {
    const vacio = cuerpo.canal === null || cuerpo.canal === "";
    const canal = CANALES.find((c) => c === cuerpo.canal);
    if (!vacio && !canal) return "Canal no válido";
    tarjeta.canal = canal ?? null;
  }
  if ("motivoRechazo" in cuerpo) {
    const vacio = cuerpo.motivoRechazo === null || cuerpo.motivoRechazo === "";
    const motivo = MOTIVOS_RECHAZO.find((m) => m === cuerpo.motivoRechazo);
    if (!vacio && !motivo) return "Motivo de rechazo no válido";
    tarjeta.motivoRechazo = motivo ?? null;
  }

  const datosProyecto = cuerpo.proyecto;
  if (datosProyecto && typeof datosProyecto === "object") {
    for (const campo of ["carpeta", "repo", "stack", "demo", "estado", "sector"] as const) {
      if (!(campo in datosProyecto)) continue;
      const valor = texto((datosProyecto as Record<string, unknown>)[campo]);
      if (valor === undefined) return `Valor no válido en ${campo}`;
      proyecto[campo] = valor;
    }
  }
  return { tarjeta, proyecto };
}

/** Posición al final de una columna. */
async function ultimaPosicion(db: ReturnType<typeof drizzle>, etapa: Etapa): Promise<number> {
  const [fila] = await db.select({ ultimo: max(tarjetas.orden) }).from(tarjetas).where(eq(tarjetas.etapa, etapa));
  return (fila?.ultimo ?? -1) + 1;
}

rutasDatos.post("/api/tarjetas", async (c) => {
  const cuerpo = await c.req.json<Record<string, unknown>>().catch(() => null);
  if (!cuerpo || typeof cuerpo !== "object") return c.json({ error: "Cuerpo no válido" }, 400);
  if (!("nombre" in cuerpo)) return c.json({ error: "El nombre es obligatorio" }, 400);
  const campos = leerCampos(cuerpo);
  if (typeof campos === "string") return c.json({ error: campos }, 400);

  const db = drizzle(c.env.DB);
  const { tarjeta, proyecto } = campos;
  const etapa = tarjeta.etapa ?? "Prospecto";
  const nombre = tarjeta.nombre as string;

  // Cada tarjeta nace con su proyecto, salvo que se indique uno que ya exista (proyectoId).
  const proyectoExistente = typeof cuerpo.proyectoId === "string" ? cuerpo.proyectoId : null;
  let proyectoId: string;
  if (proyectoExistente) {
    const [encontrado] = await db.select({ id: proyectos.id }).from(proyectos).where(eq(proyectos.id, proyectoExistente));
    if (!encontrado) return c.json({ error: "Proyecto no encontrado" }, 404);
    const [yaTiene] = await db.select({ id: tarjetas.id }).from(tarjetas).where(eq(tarjetas.proyectoId, proyectoExistente));
    if (yaTiene) return c.json({ error: "Ese proyecto ya está en el seguimiento" }, 400);
    proyectoId = proyectoExistente;
  } else {
    proyectoId = nombreDeArchivo(nombre);
    const [existente] = await db.select({ id: proyectos.id }).from(proyectos).where(eq(proyectos.id, proyectoId));
    if (existente) proyectoId = `${proyectoId}-${crypto.randomUUID().slice(0, 6)}`;
  }
  const id = `c-${proyectoId}`;

  const alta = db.insert(tarjetas).values({
    id,
    nombre,
    lugar: tarjeta.lugar ?? null,
    categoria: tarjeta.categoria ?? "fria",
    etapa,
    nota: tarjeta.nota ?? null,
    siguiente: tarjeta.siguiente ?? null,
    fechaSiguiente: tarjeta.fechaSiguiente ?? null,
    enPausa: tarjeta.enPausa ?? false,
    canal: tarjeta.canal ?? null,
    motivoRechazo: tarjeta.motivoRechazo ?? null,
    proyectoId,
    orden: await ultimaPosicion(db, etapa),
  });
  if (proyectoExistente) {
    await alta;
    if (etapa === ETAPA_CLIENTE) await db.update(proyectos).set({ tipo: "cliente" }).where(eq(proyectos.id, proyectoId));
  } else {
    await db.batch([
      db.insert(proyectos).values({
        id: proyectoId,
        nombre,
        tipo: etapa === ETAPA_CLIENTE ? "cliente" : "prospecto",
        lugar: tarjeta.lugar ?? null,
        estado: proyecto.estado ?? null,
        sector: proyecto.sector ?? null,
        demo: proyecto.demo ?? null,
        stack: proyecto.stack ?? null,
        repo: proyecto.repo ?? null,
        carpeta: proyecto.carpeta ?? null,
      }),
      alta,
    ]);
  }
  return c.json({ ok: true, id }, 201);
});

// Cambiar cualquier campo de una tarjeta o de su proyecto. Al entrar en "Cliente" el proyecto pasa a cliente.
rutasDatos.patch("/api/tarjetas/:id", async (c) => {
  const cuerpo = await c.req.json<Record<string, unknown>>().catch(() => null);
  if (!cuerpo || typeof cuerpo !== "object") return c.json({ error: "Cuerpo no válido" }, 400);
  const campos = leerCampos(cuerpo);
  if (typeof campos === "string") return c.json({ error: campos }, 400);

  const db = drizzle(c.env.DB);
  const id = c.req.param("id");
  const [actual] = await db.select().from(tarjetas).where(eq(tarjetas.id, id));
  if (!actual) return c.json({ error: "Tarjeta no encontrada" }, 404);

  const { tarjeta, proyecto } = campos;
  const cambiaDeColumna = tarjeta.etapa !== undefined && tarjeta.etapa !== actual.etapa;
  const cambiosTarjeta = { ...tarjeta, ...(cambiaDeColumna ? { orden: await ultimaPosicion(db, tarjeta.etapa as Etapa) } : {}) };
  const cambiosProyecto = {
    ...proyecto,
    ...(tarjeta.nombre !== undefined ? { nombre: tarjeta.nombre } : {}),
    ...(tarjeta.lugar !== undefined ? { lugar: tarjeta.lugar } : {}),
    ...(tarjeta.etapa === ETAPA_CLIENTE ? { tipo: "cliente" as const } : {}),
  };
  if (Object.keys(cambiosTarjeta).length === 0 && Object.keys(cambiosProyecto).length === 0) {
    return c.json({ error: "No hay nada que cambiar" }, 400);
  }

  const operaciones = [];
  if (Object.keys(cambiosTarjeta).length > 0) operaciones.push(db.update(tarjetas).set(cambiosTarjeta).where(eq(tarjetas.id, id)));
  if (actual.proyectoId && Object.keys(cambiosProyecto).length > 0) {
    operaciones.push(db.update(proyectos).set(cambiosProyecto).where(eq(proyectos.id, actual.proyectoId)));
  }
  if (operaciones.length > 0) await db.batch(operaciones as [(typeof operaciones)[number], ...typeof operaciones]);
  return c.json({ ok: true });
});

// Borra la tarjeta y su proyecto con sus comentarios (los proyectos propios, como M4rKitS.dev, se conservan).
rutasDatos.delete("/api/tarjetas/:id", async (c) => {
  const db = drizzle(c.env.DB);
  const id = c.req.param("id");
  const [actual] = await db.select().from(tarjetas).where(eq(tarjetas.id, id));
  if (!actual) return c.json({ error: "Tarjeta no encontrada" }, 404);

  const [proyecto] = actual.proyectoId ? await db.select().from(proyectos).where(eq(proyectos.id, actual.proyectoId)) : [];
  if (proyecto && proyecto.tipo !== "propio") await db.batch([...bajaDeProyecto(db, proyecto.id)]);
  else await db.delete(tarjetas).where(eq(tarjetas.id, id));
  return c.json({ ok: true });
});
