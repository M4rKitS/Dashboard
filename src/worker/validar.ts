// Validación sencilla de los cuerpos JSON que llegan a la API.
// Una regla termina en "!" si el campo es obligatorio al crear.

export type Regla =
  | "texto" | "texto!" | "fecha" | "fecha!" | "hora" | "booleano" | "entero" | "entero!" | "numero" | "numero!"
  | readonly string[];
export type Reglas = Record<string, Regla>;

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Devuelve los valores buenos, o un mensaje de error en castellano. */
export function validar(cuerpo: unknown, reglas: Reglas, crear: boolean): Record<string, unknown> | string {
  if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) return "Cuerpo no válido";
  const entrada = cuerpo as Record<string, unknown>;
  const salida: Record<string, unknown> = {};

  for (const [campo, regla] of Object.entries(reglas)) {
    const obligatorio = typeof regla === "string" && regla.endsWith("!");
    if (!(campo in entrada)) {
      if (crear && obligatorio) return `Falta ${campo}`;
      continue;
    }
    const valor = entrada[campo];
    const tipo = typeof regla === "string" ? regla.replace("!", "") : "enum";

    if (tipo === "enum") {
      if (!(regla as readonly string[]).includes(valor as string)) return `Valor no válido en ${campo}`;
      salida[campo] = valor;
    } else if (tipo === "texto") {
      if (valor !== null && typeof valor !== "string") return `Valor no válido en ${campo}`;
      const limpio = typeof valor === "string" ? valor.trim() : null;
      if (limpio !== null && limpio.length > 2000) return `${campo} es demasiado largo`;
      if (obligatorio && !limpio) return `Falta ${campo}`;
      salida[campo] = limpio || null;
    } else if (tipo === "fecha" || tipo === "hora") {
      if (valor === null || valor === "") {
        if (obligatorio) return `Falta ${campo}`;
        salida[campo] = null;
      } else if (typeof valor !== "string" || !(tipo === "fecha" ? FECHA : HORA).test(valor)) {
        return `${tipo === "fecha" ? "Fecha" : "Hora"} no válida en ${campo}`;
      } else salida[campo] = valor;
    } else if (tipo === "booleano") {
      if (typeof valor !== "boolean") return `Valor no válido en ${campo}`;
      salida[campo] = valor;
    } else {
      // entero y numero: se aceptan números y textos numéricos; vacío es null
      if (valor === null || valor === "") {
        if (obligatorio) return `Falta ${campo}`;
        salida[campo] = null;
      } else {
        const n = Number(valor);
        if (!Number.isFinite(n) || (tipo === "entero" && !Number.isInteger(n))) return `Número no válido en ${campo}`;
        salida[campo] = n;
      }
    }
  }
  return salida;
}
