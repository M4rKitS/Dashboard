import { Hono } from "hono";
import { rutasDatos } from "./rutas/datos";
import type { Entorno } from "./tipos";

// API del panel. Cada recurso nuevo (eventos, recordatorios…) vive en su propio
// archivo dentro de ./rutas y se monta aquí.
const app = new Hono<{ Bindings: Entorno }>();

// Comprobación sencilla de que el Worker responde.
app.get("/api/salud", (c) => c.json({ ok: true }));
app.route("/", rutasDatos);

export default app;
