// Servicio de macOS (LaunchAgent) que mantiene el panel encendido en http://localhost:5180
// desde que inicias sesión. Uso: npm run servicio -- instalar | desinstalar | estado | reiniciar
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ETIQUETA = "dev.m4rkits.panel";
const PUERTO = 5180;
const proyecto = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const plist = join(homedir(), "Library/LaunchAgents", `${ETIQUETA}.plist`);
const registro = join(homedir(), "Library/Logs/PanelM4rKitS.log");
const dominio = `gui/${process.getuid()}`;

const launchctl = (...args) => execFileSync("launchctl", args, { stdio: "pipe" }).toString();
const intentar = (fn) => {
  try {
    return fn();
  } catch {
    return null;
  }
};
const escapar = (t) => t.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

function contenidoPlist() {
  // Primero una copia de seguridad, luego los avisos de recordatorios en segundo plano y por
  // último el servidor; si cae, launchd lo vuelve a levantar (y con él, los avisos).
  const orden =
    `"${process.execPath}" scripts/copia-seguridad.mjs; ` +
    `"${process.execPath}" scripts/avisos.mjs & ` +
    `exec "${process.execPath}" node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port ${PUERTO} --strictPort`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>${ETIQUETA}</string>
  <key>ProgramArguments</key>
  <array><string>/bin/sh</string><string>-c</string><string>${escapar(orden)}</string></array>
  <key>WorkingDirectory</key><string>${escapar(proyecto)}</string>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>10</integer>
  <key>StandardOutPath</key><string>${escapar(registro)}</string>
  <key>StandardErrorPath</key><string>${escapar(registro)}</string>
</dict>
</plist>
`;
}

const acciones = {
  instalar() {
    mkdirSync(dirname(plist), { recursive: true });
    mkdirSync(dirname(registro), { recursive: true });
    writeFileSync(plist, contenidoPlist());
    intentar(() => launchctl("bootout", `${dominio}/${ETIQUETA}`));
    launchctl("bootstrap", dominio, plist);
    console.log(`Servicio instalado. El panel estará en http://localhost:${PUERTO}`);
    console.log(`Registro: ${registro}`);
  },
  desinstalar() {
    intentar(() => launchctl("bootout", `${dominio}/${ETIQUETA}`));
    rmSync(plist, { force: true });
    console.log("Servicio desinstalado. Tus datos no se han tocado.");
  },
  reiniciar() {
    launchctl("kickstart", "-k", `${dominio}/${ETIQUETA}`);
    console.log("Servicio reiniciado.");
  },
  estado() {
    const salida = intentar(() => launchctl("print", `${dominio}/${ETIQUETA}`));
    if (!salida) return console.log("El servicio no está instalado.");
    const linea = (clave) => salida.split("\n").find((l) => l.trim().startsWith(clave))?.trim() ?? `${clave} ?`;
    console.log(linea("state"), "|", linea("pid"), "|", linea("last exit code"));
    console.log(`Dirección: http://localhost:${PUERTO}`);
  },
};

const accion = acciones[process.argv[2]];
if (!accion) {
  console.error("Uso: npm run servicio -- instalar | desinstalar | estado | reiniciar");
  process.exit(1);
}
accion();
