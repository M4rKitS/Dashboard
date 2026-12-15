import { Link, useParams } from "react-router";
import { Cabecera } from "../componentes/Cabecera";
import { useDatos } from "../datos/DatosProvider";
import { fechaCorta } from "../lib/fechas";
import { tarjetaDe } from "../lib/relaciones";
import { valor } from "../lib/texto";
import "./FichaProspecto.css";

// Ficha de un proyecto de prospección. Es de solo lectura hasta la Fase 2.
export function FichaProspecto() {
  const { id } = useParams();
  const { datos } = useDatos();
  const proyecto = datos.proyectos.find((p) => p.id === id && p.tipo === "prospecto");

  if (!proyecto) {
    return (
      <>
        <Cabecera etiqueta="Prospección" subtitulo="No encuentro ese proyecto de prospección." />
        <Link className="boton-claro ficha-volver" to="/prospeccion">
          Volver a Prospección
        </Link>
      </>
    );
  }

  const tarjeta = tarjetaDe(proyecto, datos.tarjetas);

  return (
    <>
      <Cabecera etiqueta={proyecto.nombre} subtitulo={valor(proyecto.lugar)} />
      <Link className="boton-claro ficha-volver" to="/prospeccion">
        ← Volver a Prospección
      </Link>

      <div className="ficha-cuerpo">
        <section className="tarjeta" aria-labelledby="estado-titulo">
          <h2 id="estado-titulo" className="etiqueta">
            Estado
          </h2>
          <dl className="datos">
            <div>
              <dt>Etapa</dt>
              <dd>{valor(tarjeta?.etapa ?? proyecto.estado)}</dd>
            </div>
            <div>
              <dt>Demo</dt>
              <dd>{valor(proyecto.demo)}</dd>
            </div>
            <div>
              <dt>Siguiente paso</dt>
              <dd className="siguiente">{valor(tarjeta?.siguiente)}</dd>
            </div>
            <div>
              <dt>Fecha del paso</dt>
              <dd>{valor(fechaCorta(tarjeta?.fechaSiguiente ?? null))}</dd>
            </div>
            <div>
              <dt>Último contacto</dt>
              <dd>{valor(null)}</dd>
            </div>
            <div>
              <dt>Notas</dt>
              <dd>{valor(tarjeta?.nota)}</dd>
            </div>
          </dl>
        </section>

        <section className="tarjeta" aria-labelledby="proyecto-titulo">
          <h2 id="proyecto-titulo" className="etiqueta">
            Proyecto
          </h2>
          <dl className="datos">
            <div>
              <dt>Repositorio</dt>
              <dd>{proyecto.repo ?? "sin repositorio"}</dd>
            </div>
            <div>
              <dt>Stack</dt>
              <dd>{valor(proyecto.stack)}</dd>
            </div>
            <div>
              <dt>Última actividad</dt>
              <dd>{valor(fechaCorta(proyecto.ultimaActividad))}</dd>
            </div>
            <div>
              <dt>Carpeta</dt>
              <dd>{valor(proyecto.carpeta)}</dd>
            </div>
          </dl>
        </section>
      </div>
    </>
  );
}
