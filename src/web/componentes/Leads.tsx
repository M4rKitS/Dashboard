import { useCallback, useEffect, useMemo, useState } from "react";
import { llamar, useDatos } from "../datos/DatosProvider";
import type { EstadoLead, Lead } from "../datos/tipos";
import { nombreLead, opcionesLead } from "../lib/opciones";
import { Formulario, type CampoForm } from "./Formulario";
import "./Leads.css";

const POR_PAGINA = 25;
const sinTexto = (v: string | number | null | undefined) => (v === null || v === undefined ? "" : String(v));

function DialogoLead({ lead, onCerrar, onCambio }: { lead?: Lead; onCerrar: () => void; onCambio: () => Promise<void> }) {
  const { guardar } = useDatos();
  const [mensaje, setMensaje] = useState<string | null>(null);

  const campos: CampoForm[] = [
    { id: "nombre", etiqueta: "Nombre", requerido: true },
    { id: "contacto", etiqueta: "Estado de contacto", tipo: "select", opciones: opcionesLead },
    { id: "notas", etiqueta: "Notas", tipo: "area" },
    { id: "sep", etiqueta: "Datos de la empresa", tipo: "separador" },
    { id: "puntuacion", etiqueta: "Puntuación", tipo: "numero" },
    { id: "telefono", etiqueta: "Teléfono" },
    { id: "ciudad", etiqueta: "Ciudad" },
    { id: "provincia", etiqueta: "Provincia" },
    { id: "estadoWeb", etiqueta: "Estado de la web" },
    { id: "web", etiqueta: "Web" },
    { id: "valoracion", etiqueta: "Valoración", tipo: "numero" },
    { id: "resenas", etiqueta: "Reseñas", tipo: "numero" },
    { id: "sector", etiqueta: "Sector" },
    { id: "tipo", etiqueta: "Tipo de cliente" },
    { id: "cadena", etiqueta: "¿Es cadena?" },
    { id: "resumen", etiqueta: "Resumen", tipo: "area" },
    { id: "anguloVenta", etiqueta: "Ángulo de venta", tipo: "area" },
    { id: "maps", etiqueta: "Enlace de Maps" },
  ];

  const inicial: Record<string, string> = {
    nombre: lead?.nombre ?? "", contacto: lead?.contacto ?? "nuevo", notas: sinTexto(lead?.notas),
    puntuacion: sinTexto(lead?.puntuacion), telefono: sinTexto(lead?.telefono), ciudad: sinTexto(lead?.ciudad),
    provincia: sinTexto(lead?.provincia), estadoWeb: sinTexto(lead?.estadoWeb), web: sinTexto(lead?.web),
    valoracion: sinTexto(lead?.valoracion), resenas: sinTexto(lead?.resenas), sector: sinTexto(lead?.sector),
    tipo: sinTexto(lead?.tipo), cadena: sinTexto(lead?.cadena), resumen: sinTexto(lead?.resumen),
    anguloVenta: sinTexto(lead?.anguloVenta), maps: sinTexto(lead?.maps),
  };

  const ejecutar = async (accion: () => Promise<unknown>) => {
    try {
      await accion();
      await onCambio();
      return true;
    } catch (e) {
      setMensaje(`No se pudo guardar: ${e instanceof Error ? e.message : "error desconocido"}.`);
      return false;
    }
  };

  const alSeguimiento = async () => {
    if (!lead) return;
    const bien = await guardar("POST", "/api/tarjetas", {
      nombre: lead.nombre,
      lugar: [lead.ciudad, lead.provincia].filter(Boolean).join(", ") || null,
      categoria: "fria",
      etapa: "Prospecto",
      nota: lead.anguloVenta,
      proyecto: { sector: lead.sector },
    });
    if (bien) {
      await ejecutar(() => llamar("PATCH", `/api/leads/${lead.id}`, { contacto: lead.contacto === "nuevo" ? "contactado" : lead.contacto }));
      setMensaje("Añadido al Seguimiento, en la columna Prospecto.");
    }
  };

  return (
    <Formulario
      titulo={lead ? lead.nombre : "Nuevo lead"}
      campos={campos}
      inicial={inicial}
      onGuardar={(cuerpo) => ejecutar(() => llamar(lead ? "PATCH" : "POST", lead ? `/api/leads/${lead.id}` : "/api/leads", cuerpo))}
      onBorrar={lead ? () => ejecutar(() => llamar("DELETE", `/api/leads/${lead.id}`)) : undefined}
      avisoBorrado="Se borrará este lead de la lista."
      onCerrar={onCerrar}
    >
      {mensaje && (
        <p className="leads-mensaje" role="status">
          {mensaje}
        </p>
      )}
      {lead && (
        <div className="acciones leads-acciones">
          <button type="button" className="boton-claro" onClick={() => void alSeguimiento()}>
            Añadir al Seguimiento
          </button>
          {lead.maps && (
            <a className="boton-claro" href={lead.maps} target="_blank" rel="noreferrer noopener">
              Abrir en Maps
            </a>
          )}
          {lead.web && /^https?:\/\//.test(lead.web) && (
            <a className="boton-claro" href={lead.web} target="_blank" rel="noreferrer noopener">
              Abrir la web
            </a>
          )}
        </div>
      )}
    </Formulario>
  );
}

/** Lista de instaladores de Levante: buscar, filtrar, cambiar el estado de contacto y llevarlos al Seguimiento. */
export function Leads() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [contacto, setContacto] = useState("");
  const [estadoWeb, setEstadoWeb] = useState("");
  const [provincia, setProvincia] = useState("");
  const [visibles, setVisibles] = useState(POR_PAGINA);
  const [ventana, setVentana] = useState<{ lead?: Lead } | null>(null);

  const cargar = useCallback(async () => {
    try {
      setLeads((await (await llamar("GET", "/api/leads")).json()) as Lead[]);
      setError(null);
    } catch {
      setError("No se pudo cargar la lista de leads.");
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const valores = (campo: "estadoWeb" | "provincia") =>
    [...new Set((leads ?? []).map((l) => l[campo]).filter((v): v is string => !!v))].sort((a, b) => a.localeCompare(b, "es"));

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return (leads ?? []).filter(
      (l) =>
        (!contacto || l.contacto === contacto) &&
        (!estadoWeb || l.estadoWeb === estadoWeb) &&
        (!provincia || l.provincia === provincia) &&
        (!q || [l.nombre, l.ciudad, l.sector, l.telefono].some((v) => v?.toLowerCase().includes(q))),
    );
  }, [leads, busqueda, contacto, estadoWeb, provincia]);

  const cambiarContacto = async (lead: Lead, nuevo: EstadoLead) => {
    setLeads((ls) => ls?.map((l) => (l.id === lead.id ? { ...l, contacto: nuevo } : l)) ?? null);
    try {
      await llamar("PATCH", `/api/leads/${lead.id}`, { contacto: nuevo });
    } catch {
      setError("No se pudo guardar el estado de contacto.");
      await cargar();
    }
  };

  const reiniciar = (f: () => void) => {
    f();
    setVisibles(POR_PAGINA);
  };

  return (
    <section className="tarjeta" aria-labelledby="leads-titulo">
      <div className="seccion-cabecera">
        <h2 id="leads-titulo" className="etiqueta">
          Instaladores de Levante
        </h2>
        <button type="button" className="boton" onClick={() => setVentana({})}>
          Nuevo lead
        </button>
      </div>

      {error && (
        <p className="aviso-error" role="alert">
          {error}
        </p>
      )}
      {ventana && <DialogoLead lead={ventana.lead} onCerrar={() => setVentana(null)} onCambio={cargar} />}

      {!leads ? (
        <p className="secundario" role="status">
          Cargando leads…
        </p>
      ) : leads.length === 0 ? (
        <p className="secundario">[por añadir] Todavía no hay leads. Se cargan con «npm run db:leads».</p>
      ) : (
        <>
          <div className="leads-filtros">
            <div className="campo">
              <label htmlFor="lead-buscar">Buscar</label>
              <input id="lead-buscar" className="control" type="search" placeholder="Nombre, ciudad, sector…" value={busqueda} onChange={(e) => reiniciar(() => setBusqueda(e.target.value))} />
            </div>
            <div className="campo">
              <label htmlFor="lead-contacto">Contacto</label>
              <select id="lead-contacto" className="control" value={contacto} onChange={(e) => reiniciar(() => setContacto(e.target.value))}>
                <option value="">Todos</option>
                {opcionesLead.map((o) => (
                  <option key={o.valor} value={o.valor}>
                    {o.texto}
                  </option>
                ))}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="lead-web">Estado de la web</label>
              <select id="lead-web" className="control" value={estadoWeb} onChange={(e) => reiniciar(() => setEstadoWeb(e.target.value))}>
                <option value="">Todos</option>
                {valores("estadoWeb").map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="lead-provincia">Provincia</label>
              <select id="lead-provincia" className="control" value={provincia} onChange={(e) => reiniciar(() => setProvincia(e.target.value))}>
                <option value="">Todas</option>
                {valores("provincia").map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </div>
          </div>

          <p className="secundario leads-cuenta" role="status">
            {filtrados.length} de {leads.length} leads, de mayor a menor puntuación.
          </p>

          {filtrados.length === 0 ? (
            <p className="secundario">Ningún lead coincide con esos filtros.</p>
          ) : (
            <div className="tabla-caja">
              <table className="tabla leads-tabla">
                <thead>
                  <tr>
                    <th scope="col">Pts.</th>
                    <th scope="col">Empresa</th>
                    <th scope="col">Ciudad</th>
                    <th scope="col">Web</th>
                    <th scope="col">Contacto</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.slice(0, visibles).map((l) => (
                    <tr key={l.id}>
                      <td>{l.puntuacion ?? "–"}</td>
                      <th scope="row">
                        {l.nombre}
                        {l.telefono && <span className="secundario leads-telefono">{l.telefono}</span>}
                        <button type="button" className="enlace-boton" onClick={() => setVentana({ lead: l })}>
                          Ver y editar<span className="solo-lector"> {l.nombre}</span>
                        </button>
                      </th>
                      <td>{l.ciudad ?? "–"}</td>
                      <td>{l.estadoWeb ?? "–"}</td>
                      <td>
                        <label className="solo-lector" htmlFor={`contacto-${l.id}`}>
                          Estado de contacto de {l.nombre}
                        </label>
                        <select id={`contacto-${l.id}`} className="control leads-estado" value={l.contacto} onChange={(e) => void cambiarContacto(l, e.target.value as EstadoLead)}>
                          {opcionesLead.map((o) => (
                            <option key={o.valor} value={o.valor}>
                              {nombreLead[o.valor as EstadoLead]}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {filtrados.length > visibles && (
            <button type="button" className="boton-claro leads-mas" onClick={() => setVisibles((v) => v + POR_PAGINA)}>
              Mostrar {Math.min(POR_PAGINA, filtrados.length - visibles)} más
            </button>
          )}
        </>
      )}
    </section>
  );
}
