// Guarda una copia de la base de datos con la fecha en el nombre. Usa la orden .backup de
// sqlite3, que es segura aunque el panel esté en marcha. Conserva las últimas 30 copias.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { COPIAS, DATOS } from "./ruta-datos.mjs";

const carpetaD1 = join(DATOS, "v3/d1/miniflare-D1DatabaseObject");
const origen = existsSync(carpetaD1)
  ? readdirSync(carpetaD1).find((f) => f.endsWith(".sqlite") && f !== "metadata.sqlite")
  : undefined;

if (!origen) {
  console.log("Todavía no hay base de datos que copiar.");
  process.exit(0);
}

mkdirSync(COPIAS, { recursive: true });
const d = new Date();
const dos = (n) => String(n).padStart(2, "0");
const sello = `${d.getFullYear()}${dos(d.getMonth() + 1)}${dos(d.getDate())}-${dos(d.getHours())}${dos(d.getMinutes())}`;
const destino = join(COPIAS, `panel-${sello}.sqlite`);
execFileSync("sqlite3", [join(carpetaD1, origen), `.backup '${destino}'`]);
// Deja la copia en un único archivo (sin ficheros -wal y -shm al lado).
execFileSync("sqlite3", [destino, "PRAGMA journal_mode=DELETE;"]);
for (const resto of ["-wal", "-shm"]) rmSync(destino + resto, { force: true });

const copias = readdirSync(COPIAS).filter((f) => /^panel-.*\.sqlite$/.test(f)).sort();
for (const vieja of copias.slice(0, -30)) rmSync(join(COPIAS, vieja));
console.log(`Copia guardada: ${destino}`);
