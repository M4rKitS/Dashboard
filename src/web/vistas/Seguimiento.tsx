import { useState, type DragEvent } from "react";
import { AvisoError } from "../componentes/AvisoError";
import { Cabecera } from "../componentes/Cabecera";
import { DialogoTarjeta } from "../componentes/Dialogos";
import { useDatos } from "../datos/DatosProvider";
import { ETAPAS, type Categoria, type Tarjeta } from "../datos/tipos";
import { valor } from "../lib/texto";
import "./Seguimiento.css";

type Filtro = "todos" | Categoria;

const filtros: { id: Filtro; nombre: string }[] = [
  { id: "todos", nombre: "Todos" },
  { id: "cercana", nombre: "Red cercana" },
  { id: "fria", nombre: "Prospección fría" },
];

const nombresRelacion = { cliente: "Cliente", prospecto: "Prospecto", propio: "Proyecto propio" } as const;

export function Seguimiento() {
  const { datos, moverTarjeta } = useDatos();
  // Ventana abierta: nueva tarjeta (en una columna), o edición de una existente.
  const [dialogo, setDialogo] = useState<{ tarjeta?: Tarjeta; etapa?: string } | null>(null);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  // Tarjeta que se está arrastrando y columna sobre la que está.
  const [arrastrando, setArrastrando] = useState<string | null>(null);
  const [sobre, setSobre] = useState<string | null>(null);
  // Texto para lectores de pantalla tras cada movimiento.
  const [anuncio, setAnuncio] = useState("");

  const visibles = datos.tarjetas.filter((t) => filtro === "todos" || t.categoria === filtro);

  const relacion = (proyectoId: string | null): string => {
    const proyecto = datos.proyectos.find((p) => p.id === proyectoId);
    return proyecto ? nombresRelacion[proyecto.tipo] : "Sin clasificar";
  };

  const mover = (id: string, etapa: string) => {
    const tarjeta = datos.tarjetas.find((t) => t.id === id);
    if (!tarjeta || tarjeta.etapa === etapa) return;
    setAnuncio(`${tarjeta.nombre} movida a ${etapa}.`);
    void moverTarjeta(id, etapa);
  };

  const alSoltar = (evento: DragEvent, etapa: string) => {
    evento.preventDefault();
    const id = evento.dataTransfer.getData("text/plain");
    setSobre(null);
    setArrastrando(null);
    if (id) mover(id, etapa);
  };

  return (
    <>
      <Cabecera
        etiqueta="Seguimiento"
        subtitulo="Cada cliente y prospecto en su etapa. Arrastra una tarjeta a otra columna, o usa «Mover a»."
      />

      <AvisoError />
      {dialogo && <DialogoTarjeta tarjeta={dialogo.tarjeta} etapa={dialogo.etapa} onCerrar={() => setDialogo(null)} />}
      <p className="solo-lector" role="status">
        {anuncio}
      </p>

      <div className="acciones">
        <button type="button" className="boton" onClick={() => setDialogo({})}>
          Nueva tarjeta
        </button>
      </div>

      <div role="group" aria-label="Filtrar el seguimiento" className="filtros">
        <span className="secundario">Filtrar</span>
        {filtros.map((f) => (
          <button
            key={f.id}
            type="button"
            className="filtro"
            aria-pressed={filtro === f.id}
            onClick={() => setFiltro(f.id)}
          >
            {f.nombre}
          </button>
        ))}
      </div>

      <div className="columnas">
        {ETAPAS.map((etapa) => {
          const tarjetas = visibles.filter((t) => t.etapa === etapa);
          return (
            <section
              key={etapa}
              className={`columna${sobre === etapa ? " columna-destino" : ""}`}
              aria-labelledby={`col-${etapa}`}
              onDragOver={(e) => {
                if (!arrastrando) return;
                e.preventDefault(); // permite soltar aquí
                setSobre(etapa);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setSobre(null);
              }}
              onDrop={(e) => alSoltar(e, etapa)}
            >
              <div className="columna-cabecera">
                <h2 id={`col-${etapa}`} className="etiqueta">
                  {etapa}
                </h2>
                <span aria-label={`${tarjetas.length} ${tarjetas.length === 1 ? "tarjeta" : "tarjetas"}`}>{tarjetas.length}</span>
              </div>
              <button type="button" className="enlace-boton columna-anadir" onClick={() => setDialogo({ etapa })}>
                + Añadir en {etapa}
              </button>
              {tarjetas.map((t) => (
                <article
                  key={t.id}
                  className={`tarjeta ficha${arrastrando === t.id ? " arrastrada" : ""}`}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", t.id);
                    e.dataTransfer.effectAllowed = "move";
                    setArrastrando(t.id);
                  }}
                  onDragEnd={() => {
                    setArrastrando(null);
                    setSobre(null);
                  }}
                >
                  <h3>{t.nombre}</h3>
                  {/* La etapa dice por dónde va el trabajo; la relación dice si ya es cliente. */}
                  <p className="ficha-relacion">{relacion(t.proyectoId)}</p>
                  <p className="secundario">{valor(t.lugar)}</p>
                  <p>{valor(t.nota)}.</p>
                  <p className="siguiente">Siguiente: {valor(t.siguiente)}</p>
                  {t.enPausa && <span className="chip">En pausa</span>}
                  <button type="button" className="boton-claro boton-pequeno" onClick={() => setDialogo({ tarjeta: t })}>
                    Editar {t.nombre}
                  </button>
                  {/* Alternativa al arrastre para teclado y pantallas táctiles. */}
                  <div className="campo ficha-mover">
                    <label htmlFor={`mover-${t.id}`}>Mover {t.nombre} a</label>
                    <select
                      id={`mover-${t.id}`}
                      className="control"
                      value={t.etapa}
                      onChange={(e) => mover(t.id, e.target.value)}
                    >
                      {ETAPAS.map((e) => (
                        <option key={e} value={e}>
                          {e}
                        </option>
                      ))}
                    </select>
                  </div>
                </article>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
