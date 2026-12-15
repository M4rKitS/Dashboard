// Convierte el CSV de prospección en leads.sql (ignorado por git) para cargarlo con `npm run db:leads`.
// Guarda todos los campos salvo «Opinión clientes». Uso: node scripts/importar-leads.mjs [ruta-al-csv]
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const csv = resolve(process.argv[2] ?? join(raiz, "..", "Prospeccion Instaladores Levante", "leads-instaladores-levante.csv"));

/** Lector de CSV con separador «;», comillas dobles y saltos de línea dentro de los campos. */
function leer(texto) {
  const filas = [];
  let fila = [];
  let campo = "";
  let entre = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (entre) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') entre = false;
      else campo += c;
    } else if (c === '"') entre = true;
    else if (c === ";") { fila.push(campo); campo = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      fila.push(campo); campo = "";
      if (fila.some((x) => x !== "")) filas.push(fila);
      fila = [];
    } else campo += c;
  }
  if (campo !== "" || fila.length) { fila.push(campo); filas.push(fila); }
  return filas;
}

const filas = leer(readFileSync(csv, "utf8").replace(/^﻿/, ""));
const cabecera = filas.shift().map((x) => x.trim());
const col = (nombre) => {
  const i = cabecera.indexOf(nombre);
  if (i < 0) throw new Error(`Falta la columna «${nombre}» en el CSV`);
  return i;
};
const idx = {
  puntuacion: col("Puntuación"), nombre: col("Nombre"), telefono: col("Teléfono"), ciudad: col("Ciudad"),
  provincia: col("Provincia"), estadoWeb: col("Estado web"), web: col("Web"), valoracion: col("Valoración"),
  resenas: col("Reseñas"), sector: col("Sector"), tipo: col("Tipo"), cadena: col("Cadena"), resumen: col("Resumen"),
  anguloVenta: col("Ángulo de venta"), maps: col("Maps"),
};
// «Opinión clientes» se descarta a propósito.

const texto = (v) => (v && v.trim() ? `'${v.trim().replace(/'/g, "''")}'` : "NULL");
const entero = (v) => { const n = parseInt(String(v).replace(/\D/g, ""), 10); return Number.isFinite(n) ? String(n) : "NULL"; };
const decimal = (v) => { const n = parseFloat(String(v).replace(",", ".")); return Number.isFinite(n) ? String(n) : "NULL"; };

const columnas = "puntuacion, nombre, telefono, ciudad, provincia, estado_web, web, valoracion, resenas, sector, tipo, cadena, resumen, angulo_venta, maps";
const sentencias = [];
let omitidas = 0;
for (const f of filas) {
  if (!f[idx.nombre]?.trim()) { omitidas++; continue; }
  sentencias.push(
    `INSERT INTO leads (${columnas}) VALUES (${[
      entero(f[idx.puntuacion]), texto(f[idx.nombre]), texto(f[idx.telefono]), texto(f[idx.ciudad]), texto(f[idx.provincia]),
      texto(f[idx.estadoWeb]), texto(f[idx.web]), decimal(f[idx.valoracion]), entero(f[idx.resenas]), texto(f[idx.sector]),
      texto(f[idx.tipo]), texto(f[idx.cadena]), texto(f[idx.resumen]), texto(f[idx.anguloVenta]), texto(f[idx.maps]),
    ].join(", ")});`,
  );
}
writeFileSync(join(raiz, "leads.sql"), sentencias.join("\n") + "\n");
console.log(`leads.sql listo: ${sentencias.length} leads${omitidas ? `, ${omitidas} filas sin nombre omitidas` : ""}.`);
console.log("AVISO: cárgalo una sola vez, con la tabla vacía; si no, los leads se duplican.");
