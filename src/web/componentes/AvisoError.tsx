import { useDatos } from "../datos/DatosProvider";

/** Mensaje de error al guardar, visible en cualquier vista. */
export function AvisoError() {
  const { aviso, cerrarAviso } = useDatos();
  if (!aviso) return null;
  return (
    <div className="aviso-error" role="alert">
      <span>{aviso}</span>
      <button type="button" className="boton-claro" onClick={cerrarAviso}>
        Cerrar
      </button>
    </div>
  );
}
