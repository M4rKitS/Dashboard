import { useState } from "react";
import { Cabecera } from "../componentes/Cabecera";
import { datos } from "../datos/cargar";
import { ETAPAS, type Categoria } from "../datos/tipos";
import { valor } from "../lib/texto";
import "./Seguimiento.css";

type Filtro = "todos" | Categoria;

const filtros: { id: Filtro; nombre: string }[] = [
  { id: "todos", nombre: "Todos" },
  { id: "cercana", nombre: "Red cercana" },
  { id: "fria", nombre: "Prospección fría" },
];

const nombresRelacion = { cliente: "Cliente", prospecto: "Prospecto", propio: "Proyecto propio" } as const;

function relacion(proyectoId: string | undefined): string {
  const proyecto = datos.proyectos.find((p) => p.id === proyectoId);
  return proyecto ? nombresRelacion[proyecto.tipo] : "Sin clasificar";
}

export function Seguimiento() {
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const visibles = datos.tarjetas.filter((t) => filtro === "todos" || t.categoria === filtro);

  return (
    <>
      <Cabecera
        etiqueta="Seguimiento"
        subtitulo="Cada cliente y prospecto en su etapa, con lo siguiente que toca hacer."
      />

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
            <section key={etapa} className="columna" aria-labelledby={`col-${etapa}`}>
              <div className="columna-cabecera">
                <h2 id={`col-${etapa}`} className="etiqueta">
                  {etapa}
                </h2>
                <span aria-label={`${tarjetas.length} ${tarjetas.length === 1 ? "tarjeta" : "tarjetas"}`}>{tarjetas.length}</span>
              </div>
              {tarjetas.map((t) => (
                <article key={t.id} className="tarjeta ficha">
                  <h3>{t.nombre}</h3>
                  {/* La etapa dice por dónde va el trabajo; la relación dice si ya es cliente. */}
                  <p className="ficha-relacion">{relacion(t.proyectoId ?? undefined)}</p>
                  <p className="secundario">{valor(t.lugar)}</p>
                  <p>{valor(t.nota)}.</p>
                  <p className="siguiente">Siguiente: {valor(t.siguiente)}</p>
                  {t.enPausa && <span className="chip">En pausa</span>}
                </article>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
