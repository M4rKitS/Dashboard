import { useState, type DragEvent } from "react";
import { AvisoError } from "../componentes/AvisoError";
import { Cabecera } from "../componentes/Cabecera";
import { DialogoTarjeta } from "../componentes/Dialogos";
import { useDatos } from "../datos/DatosProvider";
import { ETAPAS, type Categoria, type Tarjeta } from "../datos/tipos";
import { fechaCorta } from "../lib/fechas";
import { nombreMotivo } from "../lib/opciones";
import "./Seguimiento.css";

type Filtro = "todos" | Categoria;

const filtros: { id: Filtro; nombre: string }[] = [
  { id: "todos", nombre: "Todos" },
  { id: "cercana", nombre: "Red cercana" },
  { id: "fria", nombre: "Prospección fría" },
];

// Cada columna avanza un paso en intensidad: se ve de un vistazo por dónde va el trabajo.
const tonos = ["#8fa6cf", "#6f8ccc", "#4f72d6", "#2457e6", "#1b46c8", "#16367f"];

export function Seguimiento() {
  const { datos, moverTarjeta } = useDatos();
  // Ventana abierta: tarjeta nueva o edición de una existente.
  const [dialogo, setDialogo] = useState<{ tarjeta?: Tarjeta } | null>(null);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [arrastrando, setArrastrando] = useState<string | null>(null);
  const [sobre, setSobre] = useState<string | null>(null);
  const [anuncio, setAnuncio] = useState(""); // aviso para lectores de pantalla tras mover

  const visibles = datos.tarjetas.filter((t) => filtro === "todos" || t.categoria === filtro);
  const esCliente = (t: Tarjeta) => datos.proyectos.find((p) => p.id === t.proyectoId)?.tipo === "cliente";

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
      <Cabecera etiqueta="Seguimiento" titulo="Cada cliente en su *etapa*" subtitulo="Arrastra cada tarjeta a su etapa. Haz clic para ver y editar todo." />
      <AvisoError />
      {dialogo && <DialogoTarjeta tarjeta={dialogo.tarjeta} onCerrar={() => setDialogo(null)} />}
      <p className="solo-lector" role="status">
        {anuncio}
      </p>

      <div className="barra">
        <div role="group" aria-label="Filtrar" className="segmentos">
          {filtros.map((f) => (
            <button key={f.id} type="button" aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)}>
              {f.nombre}
            </button>
          ))}
        </div>
        <button type="button" className="boton" onClick={() => setDialogo({})}>
          Nueva tarjeta
        </button>
      </div>

      <div className="columnas">
        {ETAPAS.map((etapa, i) => {
          const tarjetas = visibles.filter((t) => t.etapa === etapa);
          return (
            <section
              key={etapa}
              className={`columna${sobre === etapa ? " columna-destino" : ""}`}
              style={{ "--tono": tonos[i] } as React.CSSProperties}
              aria-labelledby={`col-${etapa}`}
              onDragOver={(e) => {
                if (!arrastrando) return;
                e.preventDefault();
                setSobre(etapa);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setSobre(null);
              }}
              onDrop={(e) => alSoltar(e, etapa)}
            >
              <div className="columna-cabecera">
                <h2 id={`col-${etapa}`}>{etapa}</h2>
                <span className="columna-cuenta" aria-label={`${tarjetas.length} tarjetas`}>
                  {tarjetas.length}
                </span>
              </div>
              {tarjetas.length === 0 && <p className="columna-vacia">Suelta una tarjeta aquí</p>}
              {tarjetas.map((t, n) => (
                <article
                  key={t.id}
                  className={`ficha${arrastrando === t.id ? " arrastrada" : ""}${t.enPausa ? " en-pausa" : ""}${t.motivoRechazo ? " rechazada" : ""}`}
                  style={{ "--n": n } as React.CSSProperties}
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
                  <button type="button" className="ficha-boton" onClick={() => setDialogo({ tarjeta: t })}>
                    <span className="ficha-cabeza">
                      <span className="ficha-nombre">{t.nombre}</span>
                      {t.lugar && <span className="ficha-lugar">{t.lugar}</span>}
                    </span>
                    <span className="ficha-etiquetas">
                      <span className={esCliente(t) ? "etiqueta-cliente" : "etiqueta-prospecto"}>{esCliente(t) ? "Cliente" : "Prospecto"}</span>
                      {t.enPausa && <span className="etiqueta-pausa">En pausa</span>}
                      {t.motivoRechazo && <span className="etiqueta-rechazo">Rechazado · {nombreMotivo[t.motivoRechazo]}</span>}
                    </span>
                    {t.siguiente && (
                      <span className="ficha-paso">
                        <span className="ficha-paso-etiqueta">Siguiente paso</span>
                        <span className="ficha-siguiente">{t.siguiente}</span>
                        {t.fechaSiguiente && <span className="ficha-fecha">{fechaCorta(t.fechaSiguiente)}</span>}
                      </span>
                    )}
                  </button>
                </article>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
