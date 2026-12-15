import { Hono } from "hono";

// API del panel. Cada recurso nuevo (tarjetas, eventos, recordatorios…)
// vivirá en su propio archivo dentro de ./rutas y se monta aquí.
const app = new Hono();

// Comprobación sencilla de que el Worker responde.
app.get("/api/salud", (c) => c.json({ ok: true }));

export default app;
