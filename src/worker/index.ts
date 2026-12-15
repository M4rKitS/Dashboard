import { Hono } from "hono";
import { rutasDatos } from "./rutas/datos";
import { rutasEdicion } from "./rutas/edicion";
import { rutasInstagram } from "./rutas/instagram";
import { rutasLeads } from "./rutas/leads";
import type { Entorno } from "./tipos";

// API del panel. Cada recurso nuevo (eventos, recordatorios…) vive en su propio
// archivo dentro de ./rutas y se monta aquí.
const app = new Hono<{ Bindings: Entorno }>();

// El panel es de uso local: la API solo atiende peticiones dirigidas a esta máquina y
// que vengan de una página de esta máquina. Así otra web abierta en el navegador no puede
// leer ni cambiar datos (ni siquiera con trucos de DNS).
const LOCALES = new Set(["localhost", "127.0.0.1", "::1"]);

function nombreLocal(valor: string): string | null {
  try {
    return new URL(valor.includes("://") ? valor : `http://${valor}`).hostname.replace(/^\[|\]$/g, "");
  } catch {
    return null;
  }
}

app.use("/api/*", async (c, next) => {
  const anfitrion = nombreLocal(c.req.header("host") ?? "");
  const origen = c.req.header("origin");
  if (!anfitrion || !LOCALES.has(anfitrion) || (origen && !LOCALES.has(nombreLocal(origen) ?? ""))) {
    return c.json({ error: "Acceso no permitido" }, 403);
  }
  await next();
});

// Comprobación sencilla de que el Worker responde.
app.get("/api/salud", (c) => c.json({ ok: true }));
app.route("/", rutasDatos);
app.route("/", rutasEdicion);
app.route("/", rutasLeads);
app.route("/", rutasInstagram);

export default app;
