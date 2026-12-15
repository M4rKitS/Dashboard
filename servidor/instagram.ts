// Lectura de la carpeta de Instagram. Es un complemento de Vite (código de Node) porque el
// Worker de Cloudflare no puede leer archivos del Mac. Solo LEE: nunca escribe, mueve ni borra.
//
//   GET /api/instagram/datos    -> contenido de dashboard/instagram.json, tal cual está ahora mismo
//   GET /api/instagram/archivo  -> un vídeo o una imagen de la carpeta, para la vista previa
//
// Como lee el archivo en cada petición, si el otro chat actualiza el JSON el panel lo ve al momento.
import { createReadStream, realpathSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { join, relative, resolve, sep } from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";

const CARPETA =
  process.env.PANEL_INSTAGRAM ?? join(homedir(), "Desktop/M4rKits.dev/PROYECTOS/Instagram_M4rKitS.dev_2026");
const JSON_DATOS = process.env.PANEL_INSTAGRAM_JSON ?? join(CARPETA, "dashboard/instagram.json");

const TIPOS: Record<string, string> = {
  ".mp4": "video/mp4",
  ".mov": "video/quicktime",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

const LOCALES = new Set(["localhost", "127.0.0.1", "::1"]);

function nombreLocal(valor: string): string | null {
  try {
    return new URL(valor.includes("://") ? valor : `http://${valor}`).hostname.replace(/^\[|\]$/g, "");
  } catch {
    return null;
  }
}

function responder(res: ServerResponse, codigo: number, cuerpo: unknown) {
  res.statusCode = codigo;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(cuerpo));
}

async function datos(res: ServerResponse) {
  let texto: string;
  try {
    texto = await readFile(JSON_DATOS, "utf8");
  } catch (e) {
    const codigo = (e as NodeJS.ErrnoException).code;
    return responder(res, 200, {
      estado: "sin-archivo",
      mensaje: codigo === "ENOENT" ? "No encuentro dashboard/instagram.json." : "No puedo leer dashboard/instagram.json.",
      ruta: JSON_DATOS,
    });
  }
  try {
    const modificado = (await stat(JSON_DATOS)).mtime.toISOString();
    return responder(res, 200, { estado: "ok", modificado, datos: JSON.parse(texto), carpeta: CARPETA });
  } catch (e) {
    return responder(res, 200, { estado: "json-invalido", mensaje: (e as Error).message, ruta: JSON_DATOS });
  }
}

/** Sirve un archivo de la carpeta con soporte de Range, para que los vídeos se puedan adelantar. */
async function archivo(req: IncomingMessage, res: ServerResponse, ruta: string) {
  try {
    const raiz = realpathSync(CARPETA);
    const real = realpathSync(resolve(raiz, ruta));
    const dentro = relative(raiz, real);
    const tipo = TIPOS[real.slice(real.lastIndexOf(".")).toLowerCase()];
    if (!tipo || dentro.startsWith("..") || dentro.startsWith(sep) || dentro === "") return responder(res, 404, { error: "No encontrado" });

    const { size } = await stat(real);
    const rango = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
    let inicio = 0;
    let fin = size - 1;
    if (rango) {
      if (rango[1] !== "") inicio = Number(rango[1]);
      if (rango[2] !== "") fin = Math.min(Number(rango[2]), size - 1);
      if (rango[1] === "" && rango[2] !== "") {
        inicio = Math.max(size - Number(rango[2]), 0);
        fin = size - 1;
      }
      if (inicio > fin) {
        res.statusCode = 416;
        res.setHeader("Content-Range", `bytes */${size}`);
        return res.end();
      }
    }
    res.statusCode = rango ? 206 : 200;
    res.setHeader("Content-Type", tipo);
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Content-Length", fin - inicio + 1);
    if (rango) res.setHeader("Content-Range", `bytes ${inicio}-${fin}/${size}`);
    createReadStream(real, { start: inicio, end: fin })
      .on("error", () => res.destroy())
      .pipe(res);
  } catch {
    responder(res, 404, { error: "No encontrado" });
  }
}

type Siguiente = (error?: unknown) => void;

function atender(req: IncomingMessage, res: ServerResponse, next: Siguiente) {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (!url.pathname.startsWith("/api/instagram/")) return next();

  const anfitrion = nombreLocal(req.headers.host ?? "");
  const origen = req.headers.origin;
  if (!anfitrion || !LOCALES.has(anfitrion) || (origen && !LOCALES.has(nombreLocal(origen) ?? ""))) {
    return responder(res, 403, { error: "Acceso no permitido" });
  }
  if (req.method !== "GET" && req.method !== "HEAD") {
    // Lo demás (casillas, resultados) lo atiende el Worker.
    return next();
  }
  if (url.pathname === "/api/instagram/datos") return void datos(res);
  if (url.pathname === "/api/instagram/archivo") return void archivo(req, res, url.searchParams.get("ruta") ?? "");
  return next();
}

export function instagram(): Plugin {
  return {
    name: "panel-instagram",
    // Sin devolver función: se registra antes que el Worker, tanto en desarrollo como en el servicio.
    configureServer(servidor) {
      servidor.middlewares.use(atender);
    },
    configurePreviewServer(servidor) {
      servidor.middlewares.use(atender);
    },
  };
}
