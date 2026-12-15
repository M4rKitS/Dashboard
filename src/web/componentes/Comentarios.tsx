import { useState, type FormEvent } from "react";
import { useDatos } from "../datos/DatosProvider";
import "./Comentarios.css";

/** Cuándo se escribió un comentario, en la zona horaria del panel. */
function cuando(iso: string, zona: string): string {
  return new Intl.DateTimeFormat("es", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: zona })
    .format(new Date(iso))
    .replace(/\./g, "");
}

/** Anotaciones con fecha sobre un proyecto, cliente o prospecto: se pueden añadir, corregir y borrar. */
export function Comentarios({ proyectoId }: { proyectoId: string }) {
  const { datos, guardar } = useDatos();
  const [texto, setTexto] = useState("");
  const [editando, setEditando] = useState<string | null>(null);
  const [borrador, setBorrador] = useState("");
  const lista = datos.comentarios.filter((c) => c.proyectoId === proyectoId);

  const añadir = async (e: FormEvent) => {
    e.preventDefault();
    if (await guardar("POST", "/api/comentarios", { proyectoId, texto })) setTexto("");
  };

  return (
    <section className="comentarios" aria-labelledby={`com-${proyectoId}`}>
      <h3 id={`com-${proyectoId}`} className="etiqueta">
        Comentarios
      </h3>
      <form onSubmit={(e) => void añadir(e)} className="comentarios-nuevo">
        <label className="solo-lector" htmlFor={`nuevo-${proyectoId}`}>
          Nuevo comentario
        </label>
        <textarea
          id={`nuevo-${proyectoId}`}
          className="control"
          rows={2}
          placeholder="Escribe una anotación…"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        <button type="submit" className="boton boton-pequeno" disabled={!texto.trim()}>
          Añadir comentario
        </button>
      </form>

      {lista.length === 0 ? (
        <p className="secundario">Todavía no hay comentarios.</p>
      ) : (
        <ul className="comentarios-lista">
          {lista.map((c) => (
            <li key={c.id}>
              <p className="secundario comentarios-fecha">{cuando(c.creadoEn, datos.ajustes.zonaHoraria)}</p>
              {editando === c.id ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (await guardar("PATCH", `/api/comentarios/${c.id}`, { texto: borrador })) setEditando(null);
                  }}
                >
                  <label className="solo-lector" htmlFor={`ed-${c.id}`}>
                    Editar comentario
                  </label>
                  <textarea id={`ed-${c.id}`} className="control" rows={3} value={borrador} onChange={(e) => setBorrador(e.target.value)} />
                  <div className="acciones">
                    <button type="submit" className="boton boton-pequeno" disabled={!borrador.trim()}>
                      Guardar
                    </button>
                    <button type="button" className="boton-claro boton-pequeno" onClick={() => setEditando(null)}>
                      Cancelar
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <p className="comentarios-texto">{c.texto}</p>
                  <div className="acciones">
                    <button
                      type="button"
                      className="enlace-boton"
                      onClick={() => {
                        setEditando(c.id);
                        setBorrador(c.texto);
                      }}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="enlace-boton"
                      onClick={() => {
                        if (window.confirm("¿Borrar este comentario? No se puede deshacer.")) void guardar("DELETE", `/api/comentarios/${c.id}`);
                      }}
                    >
                      Borrar
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
