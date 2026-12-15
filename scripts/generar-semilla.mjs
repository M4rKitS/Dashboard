// Convierte datos-iniciales.json (local, fuera de GitHub) en semilla.sql, que se carga en D1.
// Vuelve a ejecutarse sin problema: primero vacía las tablas y luego inserta todo.
import { readFileSync, writeFileSync } from "node:fs";

const datos = JSON.parse(readFileSync("datos-iniciales.json", "utf8"));

const texto = (v) => (v === null || v === undefined ? "NULL" : `'${String(v).replaceAll("'", "''")}'`);
const logico = (v) => (v ? 1 : 0);

const sql = [
  "DELETE FROM comentarios;",
  "DELETE FROM eventos;",
  "DELETE FROM recordatorios;",
  "DELETE FROM tarjetas;",
  "DELETE FROM tareas;",
  "DELETE FROM proyectos;",
  "DELETE FROM ajustes;",
];

for (const p of datos.proyectos ?? []) {
  sql.push(
    `INSERT INTO proyectos (id, nombre, tipo, estado, lugar, demo, stack, repo, carpeta, ultima_actividad) VALUES (${[
      p.id, p.nombre, p.tipo, p.estado, p.lugar, p.demo, p.stack, p.repo, p.carpeta, p.ultimaActividad,
    ].map(texto).join(", ")});`,
  );
}

(datos.tarjetas ?? []).forEach((t, i) => {
  sql.push(
    `INSERT INTO tarjetas (id, nombre, lugar, categoria, etapa, nota, siguiente, fecha_siguiente, en_pausa, proyecto_id, orden) VALUES (${[
      texto(t.id), texto(t.nombre), texto(t.lugar), texto(t.categoria), texto(t.etapa), texto(t.nota),
      texto(t.siguiente), texto(t.fechaSiguiente), logico(t.enPausa), texto(t.proyectoId), i,
    ].join(", ")});`,
  );
});

(datos.tareasSemana ?? []).forEach((t, i) => {
  sql.push(
    `INSERT INTO tareas (id, titulo, contexto, hecha, orden) VALUES (${[
      texto(t.id), texto(t.titulo), texto(t.contexto), logico(t.hecha), i,
    ].join(", ")});`,
  );
});

const ajustes = {
  zonaHoraria: datos.ajustes?.zonaHoraria,
  carpetaBase: datos.ajustes?.carpetaBase,
  actualizado: datos.actualizado,
  embudo: datos.embudo,
  tarifas: datos.tarifas,
};
for (const [clave, valor] of Object.entries(ajustes)) {
  if (valor !== undefined && valor !== null) sql.push(`INSERT INTO ajustes (clave, valor) VALUES (${texto(clave)}, ${texto(JSON.stringify(valor))});`);
}

writeFileSync("semilla.sql", sql.join("\n") + "\n");
console.log("AVISO: cargar esta semilla sustituye los proyectos, tarjetas, tareas, eventos, recordatorios y comentarios actuales.");
console.log(`semilla.sql listo: ${datos.proyectos?.length ?? 0} proyectos, ${datos.tarjetas?.length ?? 0} tarjetas, ${datos.tareasSemana?.length ?? 0} tareas.`);
