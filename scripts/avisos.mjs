// Avisos de los recordatorios como notificación del Mac. Lo arranca el servicio junto al panel.
// Mira cada 30 segundos los recordatorios pendientes y, cuando llega la hora, muestra una
// notificación genérica (sin nombres de clientes ni datos). Todo ocurre en local.
// Uso manual: node scripts/avisos.mjs            (queda vigilando)
//             node scripts/avisos.mjs --probar   (muestra una notificación de prueba y sale)
import { execFile } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const URL_PANEL = process.env.PANEL_URL ?? "http://127.0.0.1:5180";
const ARCHIVO = join(homedir(), "Library/Application Support/PanelM4rKitS/avisos.json");
const CADA_MS = 30_000;
const HORA_SIN_HORA = "09:00"; // los recordatorios sin hora avisan a esta hora
const VENTANA_MS = 24 * 3600 * 1000; // lo que venció hace más de un día ya no se avisa: se ve como «Vencido»

const DIA_MS = 86_400_000;
const enDias = (iso) => Math.round(Date.UTC(...iso.split("-").map((n, i) => (i === 1 ? n - 1 : n))) / DIA_MS);
const mas = (iso, dias) => new Date((enDias(iso) + dias) * DIA_MS).toISOString().slice(0, 10);

/** Fecha y hora de pared en la zona configurada: { dia: "AAAA-MM-DD", hora: "HH:MM" }. */
export function ahoraEnZona(zona, ahora = new Date()) {
  const [dia, hora] = new Intl.DateTimeFormat("sv-SE", { timeZone: zona, hour12: false, dateStyle: "short", timeStyle: "short" })
    .format(ahora)
    .split(" ");
  return { dia, hora };
}

/** ¿El recordatorio cae en este día según su repetición? */
function caeEn(r, dia) {
  if (dia < r.fecha) return false;
  if (r.repeticion === "diaria") return true;
  if (r.repeticion === "semanal") return (enDias(dia) - enDias(r.fecha)) % 7 === 0;
  if (r.repeticion === "mensual") {
    const [a, m] = dia.split("-").map(Number);
    const ultimo = new Date(Date.UTC(a, m, 0)).getUTCDate();
    return Number(dia.slice(8)) === Math.min(Number(r.fecha.slice(8)), ultimo);
  }
  return dia === r.fecha;
}

/** Avisos que tocan ahora y no se han mostrado: [{ clave }]. Un hecho no avisa más. */
export function avisosPendientes(recordatorios, zona, avisados, ahora = new Date()) {
  const { dia: hoy, hora } = ahoraEnZona(zona, ahora);
  const marcaAhora = Date.parse(`${hoy}T${hora}:00Z`);
  const salida = [];
  for (const r of recordatorios) {
    if (r.hecho) continue;
    for (const dia of [mas(hoy, -1), hoy]) {
      if (!caeEn(r, dia)) continue;
      const marca = Date.parse(`${dia}T${r.hora ?? HORA_SIN_HORA}:00Z`);
      const clave = `${r.id}|${dia}`;
      if (marca <= marcaAhora && marcaAhora - marca <= VENTANA_MS && !avisados.includes(clave)) salida.push({ clave });
    }
  }
  return salida;
}

function notificar(texto) {
  return new Promise((resolver) => {
    execFile("osascript", ["-e", `display notification "${texto}" with title "M4rKitS.dev"`], (error) => {
      if (error) console.error("No se pudo mostrar la notificación:", error.message);
      resolver(!error);
    });
  });
}

const leerAvisados = () => {
  try {
    return JSON.parse(readFileSync(ARCHIVO, "utf8")).avisados ?? [];
  } catch {
    return [];
  }
};
const guardarAvisados = (lista) => {
  mkdirSync(dirname(ARCHIVO), { recursive: true });
  writeFileSync(ARCHIVO, JSON.stringify({ avisados: lista.slice(-300) }));
};

async function vuelta() {
  const respuesta = await fetch(`${URL_PANEL}/api/datos`);
  if (!respuesta.ok) return;
  const datos = await respuesta.json();
  const avisados = leerAvisados();
  const toca = avisosPendientes(datos.recordatorios ?? [], datos.ajustes?.zonaHoraria ?? "Europe/Helsinki", avisados);
  if (toca.length === 0) return;
  const texto = toca.length === 1 ? "Tienes un recordatorio pendiente." : `Tienes ${toca.length} recordatorios pendientes.`;
  if (await notificar(texto)) guardarAvisados([...avisados, ...toca.map((a) => a.clave)]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--probar")) {
    const ok = await notificar("Así te avisará el panel de un recordatorio.");
    console.log(ok ? "Notificación de prueba enviada." : "Falló la notificación de prueba.");
  } else {
    console.log("Avisos de recordatorios en marcha.");
    for (;;) {
      await vuelta().catch(() => {}); // si el panel aún no ha arrancado, se reintenta en la siguiente vuelta
      await new Promise((r) => setTimeout(r, CADA_MS));
    }
  }
}
