import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { llamar, useDatos } from "../datos/DatosProvider";
import type { EstadoLead, Lead } from "../datos/tipos";
import { nombreLead, opcionesLead } from "../lib/opciones";
import { Formulario, type CampoForm } from "./Formulario";
import "./Leads.css";

const POR_PAGINA = 20;
const sinTexto = (v: string | number | null | undefined) => (v === null || v === undefined ? "" : String(v));

function DialogoLead({ lead, onCerrar, onCambio }: { lead?: Lead; onCerrar: () => void; onCambio: () => Promise<void> }) {
  const { guardar } = useDatos();
  const [mensaje, setMensaje] = useState<string | null>(null);

  const campos: CampoForm[] = [
    { id: "nombre", etiqueta: "Nombre", requerido: true },
    { id: "contacto", etiqueta: "Estado de contacto", tipo: "botones", opciones: opcionesLead },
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

const gentilicio = (l: Lead) => [l.ciudad, l.provincia].filter(Boolean).join(", ");

/** Una sola línea de dato con su etiqueta, o nada si no hay valor. */
function Dato({ etiqueta, valor }: { etiqueta: string; valor: string | number | null | undefined }) {
  if (valor === null || valor === undefined || valor === "") return null;
  return (
    <div className="lead-dato">
      <dt>{etiqueta}</dt>
      <dd>{valor}</dd>
    </div>
  );
}

type Seccion = "resumen" | "contacto" | "datos";
const secciones: { id: Seccion; nombre: string }[] = [
  { id: "resumen", nombre: "Resumen" },
  { id: "contacto", nombre: "Contacto" },
  { id: "datos", nombre: "Datos" },
];

/** Ficha desplegada de un lead, repartida en pestañas para que no se amontone. */
function FichaLead({ lead, onCambio, onEditar }: { lead: Lead; onCambio: () => Promise<void>; onEditar: () => void }) {
  const { guardar } = useDatos();
  const idBase = useId();
  const [seccion, setSeccion] = useState<Seccion>("resumen");
  const [notas, setNotas] = useState(lead.notas ?? "");
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [borrando, setBorrando] = useState(false);

  const cambiar = async (cuerpo: Record<string, unknown>) => {
    try {
      await llamar("PATCH", `/api/leads/${lead.id}`, cuerpo);
      await onCambio();
      return true;
    } catch (e) {
      setMensaje(`No se pudo guardar: ${e instanceof Error ? e.message : "error"}.`);
      return false;
    }
  };

  const alSeguimiento = async () => {
    const bien = await guardar("POST", "/api/tarjetas", {
      nombre: lead.nombre,
      lugar: gentilicio(lead) || null,
      categoria: "fria",
      etapa: "Prospecto",
      nota: lead.anguloVenta,
      proyecto: { sector: lead.sector },
    });
    if (bien) {
      if (lead.contacto === "nuevo") await cambiar({ contacto: "contactado" });
      setMensaje("Añadido al Seguimiento, en la columna Prospecto.");
    }
  };

  return (
    <div className="lead-ficha">
      <div role="tablist" aria-label={`Secciones de ${lead.nombre}`} className="segmentos lead-pestanas">
        {secciones.map((x) => (
          <button key={x.id} type="button" role="tab" id={`${idBase}-${x.id}`} aria-selected={seccion === x.id} onClick={() => setSeccion(x.id)}>
            {x.nombre}
          </button>
        ))}
      </div>

      <div role="tabpanel" aria-labelledby={`${idBase}-${seccion}`} className="lead-panel" key={seccion}>
        {seccion === "resumen" && (
          <>
            <div className="lead-bloque">
              <h4>Qué hace</h4>
              <p>{lead.resumen ?? "[por añadir]"}</p>
            </div>
            <div className="lead-bloque lead-bloque-destacado">
              <h4>Ángulo de venta</h4>
              <p>{lead.anguloVenta ?? "[por añadir]"}</p>
            </div>
          </>
        )}

        {seccion === "contacto" && (
          <>
            <div className="lead-bloque">
              <h4>Estado</h4>
              <div className="opciones" role="radiogroup" aria-label="Estado de contacto">
                {opcionesLead.map((o) => (
                  <button key={o.valor} type="button" role="radio" aria-checked={lead.contacto === o.valor} onClick={() => void cambiar({ contacto: o.valor })}>
                    {o.texto}
                  </button>
                ))}
              </div>
            </div>
            <div className="lead-bloque">
              <h4>Llegar a ellos</h4>
              <div className="acciones">
                {lead.telefono ? (
                  <a className="boton-claro" href={`tel:${lead.telefono.replace(/[^+\d]/g, "")}`}>
                    Llamar · {lead.telefono}
                  </a>
                ) : (
                  <span className="secundario">Sin teléfono</span>
                )}
                {lead.web && /^https?:\/\//.test(lead.web) && (
                  <a className="boton-claro" href={lead.web} target="_blank" rel="noreferrer noopener">
                    Abrir su web
                  </a>
                )}
                {lead.maps && (
                  <a className="boton-claro" href={lead.maps} target="_blank" rel="noreferrer noopener">
                    Ver en Maps
                  </a>
                )}
              </div>
            </div>
            <div className="lead-bloque">
              <h4>Notas</h4>
              <label className="solo-lector" htmlFor={`${idBase}-notas`}>
                Notas de {lead.nombre}
              </label>
              <textarea id={`${idBase}-notas`} className="control" rows={3} value={notas} onChange={(e) => setNotas(e.target.value)} />
              <div className="acciones">
                <button type="button" className="boton boton-pequeno" disabled={notas === (lead.notas ?? "")} onClick={() => void cambiar({ notas })}>
                  Guardar notas
                </button>
              </div>
            </div>
          </>
        )}

        {seccion === "datos" && (
          <dl className="lead-datos">
            <Dato etiqueta="Puntuación" valor={lead.puntuacion} />
            <Dato etiqueta="Sector" valor={lead.sector} />
            <Dato etiqueta="Vende a" valor={lead.tipo} />
            <Dato etiqueta="Cadena" valor={lead.cadena} />
            <Dato etiqueta="Zona" valor={gentilicio(lead)} />
            <Dato etiqueta="Estado de la web" valor={lead.estadoWeb} />
            <Dato etiqueta="Valoración" valor={lead.valoracion !== null ? `${String(lead.valoracion).replace(".", ",")} ★` : null} />
            <Dato etiqueta="Reseñas" valor={lead.resenas} />
          </dl>
        )}
      </div>

      {mensaje && (
        <p className="leads-mensaje" role="status">
          {mensaje}
        </p>
      )}

      <div className="lead-pie">
        <button type="button" className="boton" onClick={() => void alSeguimiento()}>
          Añadir al Seguimiento
        </button>
        <button type="button" className="boton-claro" onClick={onEditar}>
          Editar todos los datos
        </button>
        {!borrando ? (
          <button type="button" className="boton-claro lead-borrar" onClick={() => setBorrando(true)}>
            Borrar
          </button>
        ) : (
          <span className="lead-confirmar" role="alert">
            ¿Borrar {lead.nombre}?
            <button type="button" className="boton boton-pequeno" onClick={async () => { try { await llamar("DELETE", `/api/leads/${lead.id}`); await onCambio(); } catch { setMensaje("No se pudo borrar."); } }}>
              Sí, borrar
            </button>
            <button type="button" className="boton-claro boton-pequeno" onClick={() => setBorrando(false)}>
              No
            </button>
          </span>
        )}
      </div>
    </div>
  );
}

/** Lista de instaladores de Levante: pestañas por estado de contacto y cada lead se despliega. */
export function Leads() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [contacto, setContacto] = useState<"todos" | EstadoLead>("todos");
  const [estadoWeb, setEstadoWeb] = useState("");
  const [provincia, setProvincia] = useState("");
  const [visibles, setVisibles] = useState(POR_PAGINA);
  const [abierto, setAbierto] = useState<number | null>(null);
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

  const cuentas = useMemo(() => {
    const c: Record<string, number> = { todos: leads?.length ?? 0 };
    for (const l of leads ?? []) c[l.contacto] = (c[l.contacto] ?? 0) + 1;
    return c;
  }, [leads]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return (leads ?? []).filter(
      (l) =>
        (contacto === "todos" || l.contacto === contacto) &&
        (!estadoWeb || l.estadoWeb === estadoWeb) &&
        (!provincia || l.provincia === provincia) &&
        (!q || [l.nombre, l.ciudad, l.sector, l.telefono].some((v) => v?.toLowerCase().includes(q))),
    );
  }, [leads, busqueda, contacto, estadoWeb, provincia]);

  const reiniciar = (f: () => void) => {
    f();
    setVisibles(POR_PAGINA);
    setAbierto(null);
  };

  const pestanasContacto = [{ valor: "todos", texto: "Todos" }, ...opcionesLead];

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
          <div role="tablist" aria-label="Estado de contacto" className="segmentos leads-estados">
            {pestanasContacto.map((o) => (
              <button key={o.valor} type="button" role="tab" aria-selected={contacto === o.valor} onClick={() => reiniciar(() => setContacto(o.valor as "todos" | EstadoLead))}>
                {o.texto}
                <span className="leads-cuenta-pestana">{cuentas[o.valor] ?? 0}</span>
              </button>
            ))}
          </div>

          <div className="leads-filtros">
            <div className="campo">
              <label htmlFor="lead-buscar">Buscar</label>
              <input id="lead-buscar" className="control" type="search" placeholder="Nombre, ciudad, sector…" value={busqueda} onChange={(e) => reiniciar(() => setBusqueda(e.target.value))} />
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
            {filtrados.length} {filtrados.length === 1 ? "lead" : "leads"}, de mayor a menor puntuación.
          </p>

          {filtrados.length === 0 ? (
            <p className="secundario">Ningún lead coincide con esos filtros.</p>
          ) : (
            <ul className="leads-lista">
              {filtrados.slice(0, visibles).map((l) => {
                const abierta = abierto === l.id;
                return (
                  <li key={l.id} className={`lead${abierta ? " abierto" : ""}`}>
                    <h3 className="lead-titulo">
                      <button type="button" className="lead-cabeza" aria-expanded={abierta} aria-controls={`lead-${l.id}`} onClick={() => setAbierto(abierta ? null : l.id)}>
                        <span className="lead-puntos" aria-label={`Puntuación ${l.puntuacion ?? "sin dato"}`}>
                          {l.puntuacion ?? "–"}
                        </span>
                        <span className="lead-nombre">
                          <span className="lead-nombre-texto">{l.nombre}</span>
                          <span className="secundario lead-zona">{gentilicio(l) || "Sin zona"}</span>
                        </span>
                        <span className="lead-etiquetas">
                          {l.estadoWeb && <span className="etiqueta-etapa">{l.estadoWeb}</span>}
                          <span className={`lead-estado lead-estado-${l.contacto}`}>{nombreLead[l.contacto]}</span>
                        </span>
                        <span className="lead-flecha" aria-hidden="true" />
                      </button>
                    </h3>
                    {abierta && (
                      <div id={`lead-${l.id}`}>
                        <FichaLead lead={l} onCambio={cargar} onEditar={() => setVentana({ lead: l })} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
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
