import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import "./Formulario.css";

export interface CampoForm {
  /** Nombre del campo en la API. Con punto ("proyecto.carpeta") se envía anidado. */
  id: string;
  etiqueta: string;
  tipo?: "texto" | "area" | "fecha" | "hora" | "numero" | "select" | "casilla" | "separador";
  opciones?: { valor: string; texto: string }[];
  requerido?: boolean;
  ayuda?: string;
  /** Sugerencias para escribir más rápido; el campo sigue siendo libre. */
  sugerencias?: string[];
}

export type Valores = Record<string, string | boolean>;

interface Props {
  titulo: string;
  campos: CampoForm[];
  inicial: Valores;
  /** Recibe el cuerpo ya preparado (vacío = null, campos con punto anidados). Devuelve true si se guardó. */
  onGuardar: (cuerpo: Record<string, unknown>, valores: Valores) => Promise<boolean>;
  /** Si existe, se ofrece borrar con confirmación. */
  onBorrar?: () => Promise<boolean>;
  avisoBorrado?: string;
  textoGuardar?: string;
  onCerrar: () => void;
  /** Contenido extra bajo el formulario (por ejemplo los comentarios). */
  children?: ReactNode;
}

function aCuerpo(campos: CampoForm[], valores: Valores): Record<string, unknown> {
  const cuerpo: Record<string, unknown> = {};
  for (const c of campos) {
    if (c.tipo === "separador") continue;
    const v = valores[c.id];
    const valor = typeof v === "boolean" ? v : (v ?? "").trim() || null;
    const [grupo, subcampo] = c.id.split(".");
    if (subcampo) {
      const anidado = (cuerpo[grupo as string] ??= {}) as Record<string, unknown>;
      anidado[subcampo] = valor;
    } else cuerpo[c.id] = valor;
  }
  return cuerpo;
}

/** Ventana modal con un formulario. Se cierra con Esc, con «Cancelar» o al guardar. */
export function Formulario({ titulo, campos, inicial, onGuardar, onBorrar, avisoBorrado, textoGuardar = "Guardar", onCerrar, children }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const idBase = useId();
  const [valores, setValores] = useState<Valores>(inicial);
  const [ocupado, setOcupado] = useState(false);
  const [confirmando, setConfirmando] = useState(false);

  useEffect(() => {
    dialogo.current?.showModal();
  }, []);

  const cerrar = () => dialogo.current?.close();
  const poner = (id: string, valor: string | boolean) => setValores((v) => ({ ...v, [id]: valor }));

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setOcupado(true);
    const bien = await onGuardar(aCuerpo(campos, valores), valores);
    setOcupado(false);
    if (bien) cerrar();
  };

  const borrar = async () => {
    setOcupado(true);
    const bien = await onBorrar?.();
    setOcupado(false);
    if (bien) cerrar();
  };

  return (
    <dialog
      ref={dialogo}
      className="dialogo"
      aria-labelledby={`${idBase}-titulo`}
      onClose={onCerrar}
      onClick={(e) => {
        if (e.target === dialogo.current) cerrar(); // clic fuera de la ventana
      }}
    >
      <div className="dialogo-cuerpo">
        <h2 id={`${idBase}-titulo`}>{titulo}</h2>
        <form onSubmit={(e) => void enviar(e)} className="formulario">
          {campos.map((c) => {
            const id = `${idBase}-${c.id}`;
            if (c.tipo === "separador") {
              return (
                <h3 key={c.id} className="etiqueta formulario-separador">
                  {c.etiqueta}
                </h3>
              );
            }
            if (c.tipo === "casilla") {
              return (
                <label key={c.id} className="formulario-casilla">
                  <input type="checkbox" checked={valores[c.id] === true} onChange={(e) => poner(c.id, e.target.checked)} />
                  <span>{c.etiqueta}</span>
                </label>
              );
            }
            const comun = { id, className: "control", required: c.requerido, value: (valores[c.id] as string) ?? "" };
            return (
              <div key={c.id} className="campo">
                <label htmlFor={id}>
                  {c.etiqueta}
                  {c.requerido && " (obligatorio)"}
                </label>
                {c.tipo === "area" ? (
                  <textarea {...comun} rows={3} onChange={(e) => poner(c.id, e.target.value)} />
                ) : c.tipo === "select" ? (
                  <select {...comun} onChange={(e) => poner(c.id, e.target.value)}>
                    {c.opciones?.map((o) => (
                      <option key={o.valor} value={o.valor}>
                        {o.texto}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    {...comun}
                    list={c.sugerencias ? `${id}-lista` : undefined}
                    type={c.tipo === "fecha" ? "date" : c.tipo === "hora" ? "time" : c.tipo === "numero" ? "number" : "text"}
                    step={c.tipo === "numero" ? "any" : undefined}
                    onChange={(e) => poner(c.id, e.target.value)}
                  />
                )}
                {c.sugerencias && (
                  <datalist id={`${id}-lista`}>
                    {c.sugerencias.map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                )}
                {c.ayuda && <p className="secundario formulario-ayuda">{c.ayuda}</p>}
              </div>
            );
          })}

          <div className="formulario-botones">
            <button type="submit" className="boton" disabled={ocupado}>
              {textoGuardar}
            </button>
            <button type="button" className="boton-claro" onClick={cerrar}>
              Cancelar
            </button>
            {onBorrar && !confirmando && (
              <button type="button" className="boton-claro formulario-borrar" onClick={() => setConfirmando(true)}>
                Borrar
              </button>
            )}
          </div>

          {onBorrar && confirmando && (
            <div className="formulario-confirmar" role="alert">
              <p>{avisoBorrado ?? "Se borrará de forma definitiva."} No se puede deshacer.</p>
              <div className="formulario-botones">
                <button type="button" className="boton formulario-borrar-seguro" disabled={ocupado} onClick={() => void borrar()}>
                  Sí, borrar
                </button>
                <button type="button" className="boton-claro" onClick={() => setConfirmando(false)}>
                  No, conservar
                </button>
              </div>
            </div>
          )}
        </form>
        {children}
      </div>
    </dialog>
  );
}
