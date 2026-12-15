import { Link } from "react-router";
import { Cabecera } from "../componentes/Cabecera";
import { useDatos } from "../datos/DatosProvider";
import { fechaCorta } from "../lib/fechas";
import { POR_ANADIR, valor } from "../lib/texto";
import "./Proyectos.css";

// Sistemas: lo que sostiene el negocio por detrás. Se rellenan a medida que se cuenten.
const sistemas = [
  { titulo: "Web y presencia", detalle: "Dominios, hosting y perfiles públicos." },
  { titulo: "Copias de seguridad", detalle: "Qué se copia, dónde y cuándo." },
  { titulo: "Proyectos propios", detalle: "Herramientas y apps tuyas." },
  { titulo: "Separación de datos", detalle: "Qué datos van en cada sitio." },
];

const tipos = { cliente: "Cliente", propio: "Propio", prospecto: "Prospecto" } as const;

export function Proyectos() {
  const { datos } = useDatos();
  // Los prospectos viven en su propia sección.
  const proyectos = datos.proyectos.filter((p) => p.tipo !== "prospecto");

  return (
    <>
      <Cabecera
        etiqueta="Proyectos"
        subtitulo="Tus clientes y proyectos propios. Los prospectos tienen su sitio en Prospección."
      />

      <section className="tarjeta" aria-labelledby="lista-titulo">
        <h2 id="lista-titulo" className="etiqueta">
          Clientes y proyectos propios
        </h2>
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
        <h2 id="sistemas-titulo" className="etiqueta sistemas-titulo">
          Sistemas
        </h2>
        <p className="secundario sistemas-intro">
          Lo que sostiene el negocio por detrás. Todavía sin datos: se rellena a medida que lo cuentes.
        </p>
        <ul className="sistemas">
          {sistemas.map((s) => (
            <li key={s.titulo} className="tarjeta sistema">
              <h3>{s.titulo}</h3>
              <p>{s.detalle}</p>
              <span className="chip">{POR_ANADIR}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
