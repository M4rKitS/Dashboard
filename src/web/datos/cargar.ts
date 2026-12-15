import type { Datos } from "./tipos";

// Fase 1: los datos salen de datos-iniciales.json, un archivo local que NO se
// sube a GitHub (está en .gitignore). Si no existe, el panel arranca vacío y
// muestra "[por añadir]" en lugar de inventar nada.
const archivos = import.meta.glob<Datos>("../../../datos-iniciales.json", {
  eager: true,
  import: "default",
});

const vacios: Datos = {
  ajustes: { zonaHoraria: "Europe/Helsinki" },
  actualizado: null,
  embudo: null,
  tarifas: null,
  tareasSemana: [],
  proyectos: [],
  tarjetas: [],
};

export const hayDatosLocales = Object.keys(archivos).length > 0;

export const datos: Datos = { ...vacios, ...Object.values(archivos)[0] };
