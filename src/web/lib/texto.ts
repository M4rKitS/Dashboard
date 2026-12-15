// Si un dato falta se muestra "[por añadir]": nunca se inventa nada.
export const POR_ANADIR = "[por añadir]";

export function valor(texto: string | null | undefined): string {
  return texto && texto.trim() !== "" ? texto : POR_ANADIR;
}
