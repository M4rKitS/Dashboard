import { useState } from "react";
import { Link } from "react-router";
import { AvisoError } from "../componentes/AvisoError";
import { Cabecera } from "../componentes/Cabecera";
import { DialogoProyecto, DialogoSistema } from "../componentes/Dialogos";
import { useDatos } from "../datos/DatosProvider";
import type { Proyecto, Sistema } from "../datos/tipos";
import { fechaCorta } from "../lib/fechas";
import { POR_ANADIR, valor } from "../lib/texto";
import "./Proyectos.css";

const tipos = { cliente: "Cliente", propio: "Propio", prospecto: "Prospecto" } as const;

export function Proyectos() {
  const { datos } = useDatos();
  // Los prospectos viven en su propia sección.
  const proyectos = datos.proyectos.filter((p) => p.tipo !== "prospecto");
  const [proyecto, setProyecto] = useState<{ proyecto?: Proyecto } | null>(null);
  const [sistema, setSistema] = useState<{ sistema?: Sistema } | null>(null);

  return (
    <>
      <Cabecera
        etiqueta="Proyectos"
        titulo="Lo que *construyes* y mantienes"
        subtitulo="Tus clientes y proyectos propios. Los prospectos tienen su sitio en Prospección."
      />
      <AvisoError />
      {proyecto && <DialogoProyecto proyecto={proyecto.proyecto} onCerrar={() => setProyecto(null)} />}
      {sistema && <DialogoSistema sistema={sistema.sistema} onCerrar={() => setSistema(null)} />}

      <section className="tarjeta bento" aria-labelledby="lista-titulo">
        <div className="proyectos-cabecera">
          <h2 id="lista-titulo" className="etiqueta">
            Clientes y proyectos propios
          </h2>
          <button type="button" className="boton" onClick={() => setProyecto({})}>
            Nuevo proyecto
          </button>
        </div>
        {proyectos.length === 0 ? (
          <p className="secundario proyectos-vacio">{POR_ANADIR} Todavía no hay proyectos.</p>
        ) : (
          <ul className="proyectos-lista">
            {proyectos.map((p, n) => (
              <li key={p.id} className="proyecto" style={{ "--n": n } as React.CSSProperties}>
                <div className="proyecto-cabeza">
                  <h3>{p.nombre}</h3>
                  <span className={p.tipo === "cliente" ? "etiqueta-cliente" : "etiqueta-prospecto"}>{tipos[p.tipo]}</span>
                </div>
                <dl className="proyecto-datos">
                  <div>
                    <dt>Estado</dt>
                    <dd>{p.estado ? <span className="chip">{p.estado}</span> : valor(null)}</dd>
                  </div>
                  <div>
                    <dt>Última actividad</dt>
                    <dd>{valor(fechaCorta(p.ultimaActividad))}</dd>
                  </div>
                  <div className="proyecto-ancho">
                    <dt>Stack</dt>
                    <dd>{valor(p.stack)}</dd>
                  </div>
                  <div className="proyecto-ancho">
                    <dt>Repositorio</dt>
                    <dd>{p.repo ?? "sin repositorio"}</dd>
                  </div>
                </dl>
                <div className="proyecto-acciones">
                  <button type="button" className="boton-claro" onClick={() => setProyecto({ proyecto: p })}>
                    Editar
                    <span className="solo-lector"> {p.nombre}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="secundario proyectos-nota">
          Los prospectos están en <Link to="/prospeccion">Prospección</Link>.
        </p>
      </section>

      <section aria-labelledby="sistemas-titulo">
        <div className="proyectos-cabecera">
          <h2 id="sistemas-titulo" className="etiqueta sistemas-titulo">
            Sistemas
          </h2>
          <button type="button" className="boton-claro" onClick={() => setSistema({})}>
            Nuevo bloque
          </button>
        </div>
        <p className="secundario sistemas-intro">Lo que sostiene el negocio por detrás. Sin contraseñas ni claves.</p>
        <ul className="sistemas">
          {datos.sistemas.map((s) => (
            <li key={s.id} className="tarjeta sistema">
              <h3>{s.titulo}</h3>
              <p className="sistema-contenido">{s.contenido ?? POR_ANADIR}</p>
              <button type="button" className="boton-claro boton-pequeno" onClick={() => setSistema({ sistema: s })}>
                Editar {s.titulo}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
