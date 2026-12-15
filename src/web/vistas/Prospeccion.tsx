import { Link } from "react-router";
import { Cabecera } from "../componentes/Cabecera";
import { useDatos } from "../datos/DatosProvider";
import { tarjetaDe } from "../lib/relaciones";
import { POR_ANADIR, valor } from "../lib/texto";
import "./Prospeccion.css";

export function Prospeccion() {
  const { datos } = useDatos();
  const { embudo } = datos;
  const prospectos = datos.proyectos.filter((p) => p.tipo === "prospecto");

  // El ancho de las barras es decorativo (cada paso es más estrecho que el anterior), no una escala.
  const pasos = embudo
    ? [
        { texto: "Empresas listadas", cifra: embudo.listadas, ancho: "100%", fondo: "var(--tinta)" },
        { texto: "Sin web o con web muy pobre", cifra: embudo.sinWeb, ancho: "78%", fondo: "var(--azul-profundo)" },
        { texto: "Demos por ciclo", cifra: embudo.demosCiclo, ancho: "56%", fondo: "var(--azul-apoyo)" },
        { texto: "Demos terminadas", cifra: embudo.demosHechas, ancho: "34%", fondo: "var(--azul)" },
      ]
    : [];
  const restantes = embudo ? embudo.demosCiclo - embudo.demosHechas : 0;

  return (
    <>
      <Cabecera
        etiqueta="Prospección"
        subtitulo="Embudo de instaladores, lista de leads y una ficha por cada proyecto de prospección."
      />

      <section className="tarjeta" aria-labelledby="embudo-titulo">
        <h2 id="embudo-titulo" className="etiqueta">
          Embudo de instaladores en Levante
        </h2>
        {embudo ? (
          <>
            <p className="secundario embudo-nota">
              Ciclo actual. Cada demo lleva unas {embudo.horasPorDemo} horas: quedan {restantes} demos, unas{" "}
              {restantes * embudo.horasPorDemo} horas.
            </p>
            <ol className="embudo">
              {pasos.map((p) => (
                <li key={p.texto} className="embudo-paso" style={{ width: p.ancho, background: p.fondo }}>
                  <span>{p.texto}</span>
                  <strong>{p.cifra}</strong>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <p className="secundario embudo-nota">{POR_ANADIR} Sin datos del embudo todavía.</p>
        )}
      </section>

      <section className="tarjeta" aria-labelledby="leads-titulo">
        <h2 id="leads-titulo" className="etiqueta">
          Lista de leads
        </h2>
        <p className="secundario embudo-nota">leads-instaladores-levante · 333 filas, se cargan en la Fase 2</p>
        <div className="tabla-caja">
          <table className="tabla leads-tabla">
            <thead>
              <tr>
                <th scope="col">Puntuación</th>
                <th scope="col">Nombre</th>
                <th scope="col">Ciudad</th>
                <th scope="col">Estado web</th>
                <th scope="col">Sector</th>
                <th scope="col">Ángulo de venta</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={6} className="secundario">
                  {POR_ANADIR} Todavía no hay leads cargados.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="proyectos-titulo">
        <h2 id="proyectos-titulo" className="etiqueta prospectos-titulo">
          Proyectos de prospección
        </h2>
        {prospectos.length === 0 ? (
          <p className="secundario">{POR_ANADIR} Todavía no hay proyectos de prospección.</p>
        ) : (
          <ul className="prospectos">
            {prospectos.map((p) => {
              const tarjeta = tarjetaDe(p, datos.tarjetas);
              return (
                <li key={p.id} className="tarjeta prospecto">
                  <div className="prospecto-cabecera">
                    <h3>{p.nombre}</h3>
                    <span className="chip">{valor(p.estado)}</span>
                  </div>
                  <p className="secundario">{valor(p.lugar)}</p>
                  <p className="prospecto-dato">
                    <strong>Demo:</strong> {valor(p.demo)}
                  </p>
                  <p className="prospecto-dato">
                    <strong>Repositorio:</strong> {p.repo ?? "sin repositorio"}
                  </p>
                  <p className="siguiente">Siguiente: {valor(tarjeta?.siguiente)}</p>
                  <Link className="prospecto-enlace" to={`/prospeccion/${p.id}`}>
                    Abrir ficha de {p.nombre}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
