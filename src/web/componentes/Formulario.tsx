import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import "./Formulario.css";

export interface CampoForm {
  /** Nombre del campo en la API. Con punto ("proyecto.carpeta") se envía anidado. */
  id: string;
  etiqueta: string;
  /** «botones» es una elección única con botones (para pocas opciones); «select» para listas largas. */
  tipo?: "texto" | "area" | "fecha" | "hora" | "numero" | "select" | "botones" | "casilla" | "separador";
  opciones?: { valor: string; texto: string }[];
  requerido?: boolean;
  ayuda?: string;
  /** Sugerencias para escribir más rápido; el campo sigue siendo libre. */
  sugerencias?: string[];
  /** Pestaña donde aparece el campo (si el formulario tiene pestañas). */
  pestana?: string;
  /** «medio» ocupa media fila. Por defecto: medio en campos cortos y completo en el resto. */
  ancho?: "medio" | "completo";
}

export type Valores = Record<string, string | boolean>;

export interface Pestana {
  id: string;
  nombre: string;
  /** Contenido propio (comentarios, accesos…). Sin él, la pestaña muestra los campos que le tocan. */
  contenido?: ReactNode;
}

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
  /** Contenido fijo entre el título y las pestañas (por ejemplo un resumen en etiquetas). */
  resumen?: ReactNode;
  pestanas?: Pestana[];
  /** Contenido extra bajo el formulario cuando no hay pestañas. */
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

const esCorto = (c: CampoForm) => (c.ancho ?? (["texto", "fecha", "hora", "numero", "select"].includes(c.tipo ?? "texto") ? "medio" : "completo")) === "medio";

/** Ventana modal con un formulario, con pestañas opcionales. Se cierra con Esc, con «Cancelar» o al guardar. */
export function Formulario({
  titulo, campos, inicial, onGuardar, onBorrar, avisoBorrado, textoGuardar = "Guardar", onCerrar, resumen, pestanas, children,
}: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const idBase = useId();
  const [valores, setValores] = useState<Valores>(inicial);
  const [ocupado, setOcupado] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [activa, setActiva] = useState(pestanas?.[0]?.id ?? "");

  useEffect(() => {
    dialogo.current?.showModal();
  }, []);

  const cerrar = () => dialogo.current?.close();
  const poner = (id: string, valor: string | boolean) => setValores((v) => ({ ...v, [id]: valor }));
  const pestanaActual = pestanas?.find((p) => p.id === activa);
  const soloContenido = pestanaActual?.contenido !== undefined;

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

  const dibujar = (c: CampoForm) => {
    const id = `${idBase}-${c.id}`;
    const clase = esCorto(c) ? "" : " campo-completo";
    if (c.tipo === "separador") {
      return (
        <h3 key={c.id} className="etiqueta formulario-separador campo-completo">
          {c.etiqueta}
        </h3>
      );
    }
    if (c.tipo === "casilla") {
      return (
        <label key={c.id} className="formulario-casilla campo-completo">
          <input type="checkbox" checked={valores[c.id] === true} onChange={(e) => poner(c.id, e.target.checked)} />
          <span>{c.etiqueta}</span>
        </label>
      );
    }
    if (c.tipo === "botones") {
      return (
        <div key={c.id} className="campo campo-completo" role="radiogroup" aria-labelledby={`${id}-et`}>
          <span id={`${id}-et`} className="campo-etiqueta">
            {c.etiqueta}
          </span>
          <div className="opciones">
            {c.opciones?.map((o) => (
              <button key={o.valor} type="button" role="radio" aria-checked={valores[c.id] === o.valor} onClick={() => poner(c.id, o.valor)}>
                {o.texto}
              </button>
            ))}
          </div>
          {c.ayuda && <p className="secundario formulario-ayuda">{c.ayuda}</p>}
        </div>
      );
    }
    const comun = { id, className: "control", required: c.requerido, value: (valores[c.id] as string) ?? "" };
    return (
      <div key={c.id} className={`campo${clase}`}>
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
        <div className="dialogo-cabecera">
          <h2 id={`${idBase}-titulo`}>{titulo}</h2>
          <button type="button" className="dialogo-x" aria-label="Cerrar" onClick={cerrar}>
            ×
          </button>
        </div>
        {resumen}

        {pestanas && (
          <div role="tablist" aria-label="Secciones" className="segmentos pestanas-dialogo">
            {pestanas.map((p) => (
              <button key={p.id} type="button" role="tab" id={`${idBase}-p-${p.id}`} aria-selected={activa === p.id} onClick={() => setActiva(p.id)}>
                {p.nombre}
              </button>
            ))}
          </div>
        )}

        {soloContenido ? (
          <div role="tabpanel" aria-labelledby={`${idBase}-p-${activa}`} className="dialogo-panel">
            {pestanaActual?.contenido}
            <div className="formulario-botones">
              <button type="button" className="boton-claro" onClick={cerrar}>
                Cerrar
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={(e) => void enviar(e)} className="formulario">
            {/* Todos los campos siguen montados; solo se ocultan los de otras pestañas. */}
            <div className="formulario-rejilla" role={pestanas ? "tabpanel" : undefined} aria-labelledby={pestanas ? `${idBase}-p-${activa}` : undefined}>
              {campos.map((c) => (
                <FilaCampo key={c.id} visible={!pestanas || !c.pestana || c.pestana === activa} ancho={c.tipo === "separador" || c.tipo === "casilla" || c.tipo === "botones" || !esCorto(c)}>
                  {dibujar(c)}
                </FilaCampo>
              ))}
            </div>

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
        )}
        {!pestanas && children}
      </div>
    </dialog>
  );
}

/** Envoltorio de cada campo en la rejilla: oculta los de otras pestañas y reparte media fila o fila entera. */
function FilaCampo({ visible, ancho, children }: { visible: boolean; ancho: boolean; children: ReactNode }) {
  return (
    <div className={ancho ? "fila fila-completa" : "fila"} hidden={!visible}>
      {children}
    </div>
  );
}
