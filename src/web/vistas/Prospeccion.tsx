import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { AvisoError } from "../componentes/AvisoError";
import { Cabecera } from "../componentes/Cabecera";
import { DialogoEmbudo, DialogoTarjeta } from "../componentes/Dialogos";
import { Leads } from "../componentes/Leads";
import { useDatos } from "../datos/DatosProvider";
import { tarjetaDe } from "../lib/relaciones";
import { POR_ANADIR } from "../lib/texto";
import "./Prospeccion.css";

const pestanas = [
  { id: "prospectos", nombre: "Mis prospectos" },
  { id: "levante", nombre: "Instaladores de Levante" },
] as const;

export function Prospeccion() {
  const [params, setParams] = useSearchParams();
  const pestana = params.get("lista") === "levante" ? "levante" : "prospectos";

  return (
    <>
      <Cabecera
        etiqueta="Prospección"
        titulo="Negocios por *descubrir*"
        subtitulo="Negocios a los que quieres ofrecer una web: los que apuntas tú y la lista de instaladores."
      />
      <AvisoError />
      <div role="tablist" aria-label="Listas de prospección" className="segmentos pestanas">
        {pestanas.map((p) => (
          <button
            key={p.id}
            id={`pestana-${p.id}`}
            type="button"
            role="tab"
            aria-selected={pestana === p.id}
            aria-controls={`panel-${p.id}`}
            onClick={() => setParams(p.id === "levante" ? { lista: "levante" } : {}, { replace: true })}
          >
            {p.nombre}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${pestana}`} aria-labelledby={`pestana-${pestana}`} className="pestana-cuerpo">
        {pestana === "prospectos" ? <MisProspectos /> : <Levante />}
      </div>
    </>
  );
}

/** Negocios de cualquier tipo que has apuntado a mano, con su sector. */
function MisProspectos() {
  const { datos } = useDatos();
  const [nuevo, setNuevo] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [sector, setSector] = useState("");

  const prospectos = datos.proyectos.filter((p) => p.tipo === "prospecto");
  const sectores = useMemo(
    () => [...new Set(prospectos.map((p) => p.sector).filter((s): s is string => !!s))].sort((a, b) => a.localeCompare(b, "es")),
    [prospectos],
  );
  const q = busqueda.trim().toLowerCase();
  const lista = prospectos
    .filter((p) => (!sector || p.sector === sector) && (!q || [p.nombre, p.lugar, p.sector].some((v) => v?.toLowerCase().includes(q))))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  return (
    <>
      {nuevo && <DialogoTarjeta etapa="Prospecto" onCerrar={() => setNuevo(false)} />}
      <div className="barra">
        <div className="barra-filtros">
          <div className="campo">
            <label htmlFor="p-buscar">Buscar</label>
            <input id="p-buscar" type="search" className="control" placeholder="Nombre, lugar…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          </div>
          {sectores.length > 0 && (
            <div className="campo">
              <label htmlFor="p-sector">Tipo de negocio</label>
              <select id="p-sector" className="control" value={sector} onChange={(e) => setSector(e.target.value)}>
                <option value="">Todos</option>
                {sectores.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          )}
        </div>
        <button type="button" className="boton" onClick={() => setNuevo(true)}>
          Nuevo prospecto
        </button>
      </div>

      {prospectos.length === 0 ? (
        <p className="secundario">{POR_ANADIR} Todavía no hay prospectos. Añade el primero.</p>
      ) : lista.length === 0 ? (
        <p className="secundario">Ningún prospecto coincide.</p>
      ) : (
        <ul className="prospectos">
          {lista.map((p, n) => {
            const tarjeta = tarjetaDe(p, datos.tarjetas);
            return (
              <li key={p.id} style={{ "--n": n } as React.CSSProperties}>
                <Link className="prospecto" to={`/prospeccion/${p.id}`}>
                  <span className="prospecto-nombre">{p.nombre}</span>
                  <span className="prospecto-meta">
                    {p.sector && <span className="etiqueta-prospecto">{p.sector}</span>}
                    {p.lugar && <span className="secundario">{p.lugar}</span>}
                  </span>
                  <span className="prospecto-etapa">{tarjeta?.etapa ?? p.estado ?? "Sin etapa"}</span>
                  {tarjeta?.siguiente && <span className="ficha-siguiente">{tarjeta.siguiente}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

/** Embudo del ciclo actual y la lista de instaladores de Levante. */
function Levante() {
  const { datos } = useDatos();
  const { embudo } = datos;
  const [editando, setEditando] = useState(false);
  const [vista, setVista] = useState<"leads" | "embudo">("leads");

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
      {editando && <DialogoEmbudo onCerrar={() => setEditando(false)} />}
      <div role="tablist" aria-label="Instaladores de Levante" className="segmentos pestanas">
        <button type="button" role="tab" aria-selected={vista === "leads"} onClick={() => setVista("leads")}>
          Leads
        </button>
        <button type="button" role="tab" aria-selected={vista === "embudo"} onClick={() => setVista("embudo")}>
          Embudo del ciclo
        </button>
      </div>
      {vista === "embudo" && (
      <section className="tarjeta" aria-labelledby="embudo-titulo">
        <div className="seccion-cabecera">
          <h2 id="embudo-titulo" className="etiqueta">
            Embudo del ciclo
          </h2>
          <button type="button" className="boton-claro boton-pequeno" onClick={() => setEditando(true)}>
            {embudo ? "Editar cifras" : "Añadir cifras"}
          </button>
        </div>
        {embudo ? (
          <>
            <p className="secundario embudo-nota">
              Cada demo lleva unas {embudo.horasPorDemo} horas: quedan {restantes} demos, unas {restantes * embudo.horasPorDemo} horas.
            </p>
            <ol className="embudo">
              {pasos.map((p, i) => (
                <li key={p.texto} className="embudo-paso" style={{ width: p.ancho, background: p.fondo, "--n": i } as React.CSSProperties}>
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
      )}
      {vista === "leads" && <Leads />}
    </>
  );
}
