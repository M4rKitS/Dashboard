// Dónde viven los datos del panel: fuera de las carpetas que sincroniza iCloud.
import { homedir } from "node:os";
import { join } from "node:path";

export const BASE = join(homedir(), "Library/Application Support/PanelM4rKitS");
export const DATOS = process.env.PANEL_DATOS ?? join(BASE, "datos");
export const COPIAS = join(BASE, "copias");
