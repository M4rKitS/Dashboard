// Arranca el panel con datos de ejemplo inventados, en una base y una carpeta de Instagram
// aparte (.demo/). No toca tus datos reales. Las fechas se calculan a partir de hoy.
//
//   npm run demo              prepara los datos y arranca el panel en http://localhost:5173
//   npm run demo -- --solo-datos   solo prepara los datos, sin arrancar

import { spawn, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const DEMO = join(RAIZ, ".demo");
const DATOS = join(DEMO, "datos");
const INSTAGRAM = join(DEMO, "instagram");

// ---------- Fechas relativas a hoy ----------

const hoy = new Date();
hoy.setHours(12, 0, 0, 0);
const dia = (n) => {
  const d = new Date(hoy);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
// Lunes de esta semana (0 = lunes).
const desdeLunes = (hoy.getDay() + 6) % 7;
const lunes = dia(-desdeLunes);
const domingo = dia(6 - desdeLunes);
const q = (v) => (v === null || v === undefined ? "NULL" : `'${String(v).replace(/'/g, "''")}'`);
const b = (v) => (v ? 1 : 0);

// ---------- Datos del panel (todo inventado) ----------

const proyectos = [
  ["demo-p1", "Panadería Trigo & Luna", "cliente", "En desarrollo", "Valencia", "https://demo.example.com/trigo-luna", "React, Vite", null, null, "Alimentación"],
  ["demo-p2", "Fisioterapia Aurora", "cliente", "Entregado", "Alicante", "https://demo.example.com/aurora", "HTML, CSS", null, null, "Salud"],
  ["demo-p3", "Floristería Margarita Salvaje", "prospecto", "Contactado", "Elche", null, null, null, null, "Comercio"],
  ["demo-p4", "Escuela de Surf Marejada", "prospecto", "Propuesta", "Cádiz", null, null, null, null, "Deporte"],
  ["demo-p5", "Estudio Dental Brisa", "prospecto", "Prospecto", "Murcia", null, null, null, null, "Salud"],
  ["demo-p6", "Cervecería Faro Azul", "prospecto", "Contactado", "Castellón", null, null, null, null, "Hostelería"],
  ["demo-p8", "Taller Mecánico Rápido", "prospecto", "Rechazado", "Albacete", null, null, null, null, "Automoción"],
  ["demo-p7", "Portfolio propio", "propio", "En marcha", null, "https://demo.example.com/portfolio", "Astro", null, null, null],
];

// id, nombre, lugar, categoria, etapa, nota, siguiente, fechaSiguiente, enPausa, proyectoId, orden, canal, motivoRechazo
const tarjetas = [
  ["demo-t1", "Floristería Margarita Salvaje", "Elche", "fria", "Prospecto", "Instagram sin enlace. Pide los pedidos por mensaje.", "Enviar la demo de 1 página", dia(2), 0, "demo-p3", 0, "instagram", null],
  ["demo-t2", "Estudio Dental Brisa", "Murcia", "fria", "Prospecto", "Web antigua, no se ve bien en el móvil.", "Preparar la demo", dia(5), 0, "demo-p5", 1, "prospeccion", null],
  ["demo-t3", "Cervecería Faro Azul", "Castellón", "cercana", "Contactado", "Contestó al primer mensaje.", "Llamar para ver la carta", dia(1), 0, "demo-p6", 0, "recomendacion", null],
  ["demo-t4", "Escuela de Surf Marejada", "Cádiz", "fria", "Propuesta", "Propuesta enviada: landing y reservas.", "Preguntar si la ha visto", dia(3), 0, "demo-p4", 0, "instagram", null],
  ["demo-t5", "Panadería Trigo & Luna", "Valencia", "cercana", "En desarrollo", "Falta el texto de la sección «Quiénes somos».", "Enseñar la primera versión", dia(4), 0, "demo-p1", 0, "recomendacion", null],
  ["demo-t7", "Taller Mecánico Rápido", "Albacete", "fria", "Contactado", "Le gustó la demo pero ya tenía web hecha por un familiar.", null, null, 0, "demo-p8", 1, "prospeccion", "ya-tiene-web"],
  ["demo-t6", "Fisioterapia Aurora", "Alicante", "cercana", "Entregado", "Web publicada. Mantenimiento mensual.", "Revisar estadísticas del mes", dia(20), 0, "demo-p2", 0, "instagram", null],
];

const tareas = [
  ["demo-ta1", "Enviar 5 demos a negocios sin web", "Prospección", 1, 0],
  ["demo-ta2", "Responder presupuestos pendientes", "Clientes", 0, 1],
  ["demo-ta3", "Actualizar el portfolio con el último proyecto", "Web propia", 0, 2],
  ["demo-ta4", "Revisar las copias de seguridad", "Mantenimiento", 0, 3],
];

// id, titulo, fecha, hora, horaFin, tipo, nota, proyectoId
const eventos = [
  ["demo-e1", "Llamada con Cervecería Faro Azul", dia(1), "10:30", "11:00", "llamada", "Ver la carta y las fotos", "demo-p6"],
  ["demo-e2", "Reunión de seguimiento", dia(2), "16:00", "16:45", "reunion", null, "demo-p1"],
  ["demo-e3", "Entrega de la web de la panadería", dia(9), null, null, "entrega", null, "demo-p1"],
  ["demo-e4", "Demo para la escuela de surf", dia(4), "12:00", "12:30", "demo", null, "demo-p4"],
  ["demo-e5", "Llamada de cierre del mes", dia(14), "09:00", "09:30", "llamada", null, null],
];

// id, titulo, fecha, hora, repeticion, hecho, nota, proyectoId
const recordatorios = [
  ["demo-r1", "Enviar la factura de mantenimiento", dia(2), "09:00", "mensual", 0, null, "demo-p2"],
  ["demo-r2", "Copia de seguridad a mano", dia(6), "18:00", "semanal", 0, null, null],
  ["demo-r3", "Renovar el dominio del portfolio", dia(25), null, "ninguna", 0, "Caduca a final de mes", "demo-p7"],
  ["demo-r4", "Llamar a la floristería", dia(-1), "11:00", "ninguna", 1, null, "demo-p3"],
];

const comentarios = [
  ["demo-c1", "demo-p1", "Le gusta el estilo cálido. Quiere fotos propias del obrador.", `${dia(-3)}T10:15:00`],
  ["demo-c2", "demo-p4", "Prefiere reservas por WhatsApp en vez de formulario.", `${dia(-2)}T17:40:00`],
];

const sistemas = [
  ["demo-s1", "Proceso de una web", "Contacto, demo de 1 página, propuesta, desarrollo, revisión y entrega.", 0],
  ["demo-s2", "Mantenimiento", "Cuota mensual: cambios pequeños, copias y revisión de velocidad.", 1],
];

// puntuacion, nombre, telefono, ciudad, provincia, estadoWeb, web, valoracion, resenas, sector, tipo, resumen, angulo
const leads = [
  [92, "Instalaciones Solares Ejemplo", "600 000 001", "Alicante", "Alicante", "Sin web", null, 4.6, 38, "Energía", "Instalador", "Negocio local con buenas reseñas y sin web propia.", "Una página con contacto y presupuesto rápido."],
  [85, "Electricidad Demo Hermanos", "600 000 002", "Elche", "Alicante", "Web pobre", "http://demo.example.com", 4.2, 21, "Energía", "Instalador", "Web antigua sin versión para móvil.", "Renovar la web y añadir fotos de obras."],
  [74, "Fotovoltaica Ejemplo Sur", "600 000 003", "Murcia", "Murcia", "Sin web", null, 4.8, 64, "Energía", "Instalador", "Muchas reseñas y solo ficha de mapas.", "Una web que convierta las reseñas en llamadas."],
  [61, "Climatización Prueba", "600 000 004", "Valencia", "Valencia", "Web correcta", "http://demo.example.com", 4.0, 12, "Energía", "Instalador", "Web aceptable.", "Mejorar velocidad y formulario."],
];

const ajustes = {
  zonaHoraria: "Europe/Madrid",
  embudo: { listadas: 120, sinWeb: 47, demosCiclo: 10, demosHechas: 4, horasPorDemo: 2 },
  tarifas: { landing: 450, mantenimientoMes: 25, pago: "50 % al empezar y 50 % al entregar" },
  actualizado: dia(0),
};

// ---------- Datos de Instagram (JSON + marcas) ----------

const textoEs =
  "Tu web tiene 5 segundos para convencer.\n\nSi una visita no entiende qué haces ni cómo contactarte, se va. Aquí van 3 cosas que puedes revisar hoy.\n\n#diseñoweb #pequeñonegocio";
const textoEn =
  "Your website has 5 seconds to convince a visitor.\n\nIf they can't tell what you do or how to reach you, they leave. Here are 3 things you can check today.\n\n#webdesign #smallbusiness";

const imagenes = (carpeta) => [1, 2, 3].map((n) => `piezas/${carpeta}/0${n}.png`);

const piezas = [
  {
    id: "p-demo-carrusel-pasado",
    semana: lunes,
    fecha: dia(-2),
    hora: "19:30",
    formato: "carrusel",
    idioma: "es",
    tipo: "Enseñar",
    titulo: "Carrusel: tu web en 5 segundos",
    estado: "publicado",
    publicacion: "programada",
    carpeta: "piezas/carrusel-pasado",
    texto: textoEs,
    archivos: { imagenes: imagenes("carrusel-pasado") },
    tareas: [{ id: "t-demo-carrusel-pasado", texto: "Comprobar que el carrusel ha salido", hora: "19:45" }],
  },
  {
    id: "p-demo-reel-hoy",
    semana: lunes,
    fecha: dia(0),
    hora: "19:00",
    formato: "reel",
    idioma: "es",
    tipo: "Prueba",
    titulo: "Reel: tres señales de una web que espanta clientes",
    estado: "programado",
    publicacion: "programada",
    carpeta: "piezas/reel-hoy",
    texto: textoEs,
    instrucciones: ["Ya está programado en Instagram.", "Comprueba que sale a las 19:00."],
    tareas: [{ id: "t-demo-reel-hoy", texto: "Comprobar que el Reel ha salido (se publica solo)", hora: "19:15" }],
  },
  {
    id: "p-demo-historias-hoy",
    semana: lunes,
    fecha: dia(0),
    hora: "20:15",
    formato: "historias",
    idioma: "es",
    tipo: "Conversar",
    titulo: "Historias de hoy: la prueba de los 5 segundos",
    estado: "por revisar",
    publicacion: "manual",
    carpeta: "piezas/historias-hoy",
    archivos: { imagenes: imagenes("historias-hoy") },
    instrucciones: [
      "Abre Instagram y pulsa «Tu historia».",
      "Sube las tres historias en orden.",
      "Añade la pegatina de encuesta en la segunda.",
      "Comparte el Reel de hoy en una historia.",
    ],
    historias: [
      { archivo: "01.png", ruta: "piezas/historias-hoy/01.png", descripcion: "Portada: la pregunta." },
      {
        archivo: "02.png",
        ruta: "piezas/historias-hoy/02.png",
        descripcion: "La web buena frente a la mala.",
        pegatina: { tipo: "encuesta", pregunta: "¿Tu web pasaría la prueba?", opciones: ["Sí ✅", "No estoy seguro 🤔"], donde: "Abajo a la derecha." },
      },
      { archivo: "03.png", ruta: "piezas/historias-hoy/03.png", descripcion: "Cierre: enlace a la bio." },
    ],
    tareas: [
      { id: "t-demo-historias-subir", texto: "Subir las 3 historias", hora: "20:15" },
      { id: "t-demo-historias-compartir", texto: "Compartir el Reel en historias", hora: "20:30" },
    ],
  },
  {
    id: "p-demo-carrusel-en",
    semana: lunes,
    fecha: dia(1),
    hora: "12:00",
    formato: "carrusel",
    idioma: "en",
    tipo: "Enseñar",
    titulo: "Carousel: your website in 5 seconds",
    estado: "por revisar",
    publicacion: "programada",
    carpeta: "piezas/carrusel-en",
    texto: textoEn,
    archivos: { imagenes: imagenes("carrusel-en") },
    instrucciones: ["Revisa las 3 diapositivas.", "Prográmalo en Instagram para las 12:00.", "Marca la casilla cuando esté programado."],
    tareas: [{ id: "t-demo-carrusel-en-programar", texto: "Revisar y programar el carrusel", hora: "10:00" }],
  },
  {
    id: "p-demo-reel-en",
    semana: lunes,
    fecha: dia(3),
    hora: "19:00",
    formato: "reel",
    idioma: "en",
    tipo: "Prueba",
    titulo: "Reel: 3 signs your site scares customers away",
    estado: "en preparación",
    publicacion: "programada",
    carpeta: "piezas/reel-en",
    texto: textoEn,
  },
  {
    id: "p-demo-idea-1",
    semana: dia(7 - desdeLunes),
    fecha: null,
    formato: "reel",
    idioma: "es",
    titulo: "Reel: lo que cuesta de verdad una web pequeña",
    estado: "idea",
    publicacion: "programada",
  },
  {
    id: "p-demo-idea-2",
    semana: dia(7 - desdeLunes),
    fecha: null,
    formato: "carrusel",
    idioma: "en",
    titulo: "Carousel: 5 mistakes on contact forms",
    estado: "idea",
    publicacion: "programada",
  },
];

const instagram = {
  version: 1,
  cuenta: "@estudio.ejemplo",
  actualizado: dia(0),
  zona: "Europe/Madrid",
  semanas: [
    { id: lunes, desde: lunes, hasta: domingo, titulo: "Semana de ejemplo", estado: "en curso", nota: "Reparto: 2 Reels, 2 carruseles y historias. Mitad en inglés." },
  ],
  piezas,
  otrasTareas: [{ id: "t-demo-mensajes", fecha: dia(0), texto: "Contestar mensajes y comentarios" }],
  tareasRepetidas: [{ id: "r-demo-comentar", dias: [1, 2, 3, 4, 5], texto: "Comentar en 5 cuentas de negocios (15 minutos)" }],
  rutina: [
    { id: "rut-demo-domingo", cuando: "Domingo, 18:00", tu: "Cuentas qué ha pasado esa semana y eliges ideas.", claude: "Propone el plan de la semana siguiente." },
    { id: "rut-demo-diaria", cuando: "Cada día", tu: "Sigues la lista de Hoy y marcas lo hecho.", claude: "Mantiene el calendario al día." },
  ],
  estrategia: {
    objetivo: "Que pequeños negocios entiendan que una web clara les trae clientes.",
    publico: "Dueños de pequeños negocios locales sin web o con una web antigua.",
    idiomas: ["Español para España", "Inglés para el resto de mercados"],
    tono: { resumen: "Cercano, claro y sin jerga técnica.", pendiente: ["Definir frases que no se usan"] },
    tipos: ["Reels de pruebas", "Carruseles que enseñan", "Historias para conversar"],
    ritmo: "2 Reels, 2 carruseles e historias 4 días a la semana.",
    interaccion: { cuando: "15 minutos al día.", reparto: ["Comentar en cuentas de negocios", "Contestar mensajes"], pendiente: [] },
    limites: ["No prometer resultados", "No criticar a otros negocios"],
    pruebas: ["Webs de ejemplo propias", "Antes y después de un proyecto"],
    enlace: "Landing con contacto",
  },
  destacadas: {
    lista: [
      { id: "d-demo-proyectos", nombre: "Proyectos", contenido: "Webs que has hecho", portada: "Tres bloques", estado: "hecha", cuando: "Hecha" },
      { id: "d-demo-tips", nombre: "Consejos", contenido: "Ideas rápidas para mejorar una web", portada: "Bombilla", estado: "pendiente", cuando: "Esta semana" },
      { id: "d-demo-faq", nombre: "Preguntas", contenido: "Lo que más te preguntan", portada: "Signo de interrogación", estado: "pendiente", cuando: "Cuando haya 5 preguntas" },
    ],
    comoCrear: ["Abre tu perfil y pulsa «Nueva» en destacadas.", "Elige las historias archivadas.", "Pon el nombre y cambia la portada."],
    aviso: "Las destacadas se crean a mano en Instagram.",
  },
  decisiones: [
    { id: "dec-demo-1", pregunta: "¿Revisas gratis las webs que te manden?", para: dia(1), antes: "Antes de mañana", opciones: ["Sí, lo subo", "No, no lo subo"], nota: "Si no, quita esa historia." },
    { id: "dec-demo-2", pregunta: "¿Qué tipo de negocio es tu cliente ideal?", nota: "Con eso se prepara la lista de cuentas a seguir." },
  ],
};

const ahora = new Date().toISOString();
const marcas = [
  `INSERT OR REPLACE INTO instagram_tareas (tarea_id, hecha, actualizado) VALUES ('t-demo-carrusel-pasado', 1, ${q(ahora)});`,
  `INSERT OR REPLACE INTO instagram_tareas (tarea_id, hecha, actualizado) VALUES ('t-demo-mensajes', 1, ${q(ahora)});`,
  `INSERT OR REPLACE INTO instagram_resultados (pieza_id, visualizaciones, guardados, compartidos, mensajes, seguidores, actualizado) VALUES ('p-demo-carrusel-pasado', 1280, 54, 21, 6, 9, ${q(ahora)});`,
];

// ---------- SQL ----------

const sql = [
  "DELETE FROM comentarios; DELETE FROM eventos; DELETE FROM recordatorios; DELETE FROM tarjetas; DELETE FROM tareas;",
  "DELETE FROM sistemas; DELETE FROM leads; DELETE FROM proyectos; DELETE FROM ajustes;",
  "DELETE FROM instagram_tareas; DELETE FROM instagram_resultados; DELETE FROM instagram_decisiones;",
  ...proyectos.map((p) => `INSERT INTO proyectos (id, nombre, tipo, estado, lugar, demo, stack, repo, carpeta, sector) VALUES (${p.map(q).join(", ")});`),
  ...tarjetas.map((t) => `INSERT INTO tarjetas (id, nombre, lugar, categoria, etapa, nota, siguiente, fecha_siguiente, en_pausa, proyecto_id, orden, canal, motivo_rechazo) VALUES (${[t[0], t[1], t[2], t[3], t[4], t[5], t[6], t[7]].map(q).join(", ")}, ${b(t[8])}, ${q(t[9])}, ${t[10]}, ${q(t[11])}, ${q(t[12])});`),
  ...tareas.map((t) => `INSERT INTO tareas (id, titulo, contexto, hecha, orden) VALUES (${q(t[0])}, ${q(t[1])}, ${q(t[2])}, ${b(t[3])}, ${t[4]});`),
  ...eventos.map((e) => `INSERT INTO eventos (id, titulo, fecha, hora, hora_fin, tipo, nota, proyecto_id) VALUES (${e.map(q).join(", ")});`),
  ...recordatorios.map((r) => `INSERT INTO recordatorios (id, titulo, fecha, hora, repeticion, hecho, nota, proyecto_id) VALUES (${[r[0], r[1], r[2], r[3], r[4]].map(q).join(", ")}, ${b(r[5])}, ${q(r[6])}, ${q(r[7])});`),
  ...comentarios.map((c) => `INSERT INTO comentarios (id, proyecto_id, texto, creado_en) VALUES (${c.map(q).join(", ")});`),
  ...sistemas.map((s) => `INSERT INTO sistemas (id, titulo, contenido, orden) VALUES (${q(s[0])}, ${q(s[1])}, ${q(s[2])}, ${s[3]});`),
  ...leads.map(
    (l) =>
      `INSERT INTO leads (puntuacion, nombre, telefono, ciudad, provincia, estado_web, web, valoracion, resenas, sector, tipo, resumen, angulo_venta, contacto) VALUES (${l[0]}, ${[l[1], l[2], l[3], l[4], l[5], l[6]].map(q).join(", ")}, ${l[7]}, ${l[8]}, ${[l[9], l[10], l[11], l[12]].map(q).join(", ")}, 'nuevo');`,
  ),
  ...Object.entries(ajustes).map(([k, v]) => `INSERT INTO ajustes (clave, valor) VALUES (${q(k)}, ${q(JSON.stringify(v))});`),
  ...marcas,
].join("\n");

// ---------- Escribir todo ----------

rmSync(DEMO, { recursive: true, force: true });
mkdirSync(join(INSTAGRAM, "dashboard"), { recursive: true });
writeFileSync(join(DEMO, "semilla-demo.sql"), sql);
writeFileSync(join(INSTAGRAM, "dashboard/instagram.json"), JSON.stringify(instagram, null, 2));
for (const carpeta of ["carrusel-pasado", "historias-hoy", "carrusel-en"]) {
  mkdirSync(join(INSTAGRAM, "piezas", carpeta), { recursive: true });
  for (const n of [1, 2, 3]) copyFileSync(join(RAIZ, `demo/diapositivas/0${n}.png`), join(INSTAGRAM, "piezas", carpeta, `0${n}.png`));
}

const entorno = { ...process.env, PANEL_DATOS: DATOS, PANEL_INSTAGRAM: INSTAGRAM, PANEL_INSTAGRAM_JSON: join(INSTAGRAM, "dashboard/instagram.json") };
const wrangler = (args) => {
  const r = spawnSync("npx", ["wrangler", ...args], { cwd: RAIZ, env: entorno, stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
wrangler(["d1", "migrations", "apply", "DB", "--local", "--persist-to", DATOS]);
wrangler(["d1", "execute", "DB", "--local", "--persist-to", DATOS, "--file", join(DEMO, "semilla-demo.sql")]);

console.log("\nDatos de ejemplo listos en .demo/ (tus datos reales no se han tocado).");
if (process.argv.includes("--solo-datos")) process.exit(0);

console.log("Arrancando el panel de ejemplo. Ábrelo en la dirección que aparece abajo.\n");
spawn("npx", ["vite", ...process.argv.slice(2).filter((a) => a !== "--solo-datos")], { cwd: RAIZ, env: entorno, stdio: "inherit" });
