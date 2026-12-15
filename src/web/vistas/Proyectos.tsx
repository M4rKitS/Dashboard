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
        subtitulo="Tus clientes y proyectos propios. Los prospectos tienen su sitio en Prospección."
      />
      <AvisoError />
      {proyecto && <DialogoProyecto proyecto={proyecto.proyecto} onCerrar={() => setProyecto(null)} />}
      {sistema && <DialogoSistema sistema={sistema.sistema} onCerrar={() => setSistema(null)} />}

      <section className="tarjeta" aria-labelledby="lista-titulo">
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
          <div className="tabla-caja">
            <table className="tabla proyectos-tabla">
              <thead>
                <tr>
                  <th scope="col">Proyecto</th>
                  <th scope="col">Estado</th>
                  <th scope="col">Stack</th>
                  <th scope="col">Repositorio</th>
                  <th scope="col">Última actividad</th>
                </tr>
              </thead>
              <tbody>
                {proyectos.map((p) => (
                  <tr key={p.id}>
                    <th scope="row">
                      {p.nombre}
                      <span className="proyecto-tipo">{tipos[p.tipo]}</span>
                      <button type="button" className="boton-claro boton-pequeno proyecto-editar" onClick={() => setProyecto({ proyecto: p })}>
                        Editar {p.nombre}
                      </button>
                    </th>
                    <td>
                      <span className="chip">{valor(p.estado)}</span>
                    </td>
                    <td>{valor(p.stack)}</td>
                    <td>{p.repo ?? "sin repositorio"}</td>
                    <td>{valor(fechaCorta(p.ultimaActividad))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
