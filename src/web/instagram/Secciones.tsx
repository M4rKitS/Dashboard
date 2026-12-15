import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { fechaMuyCorta } from "./fechas";
import { useInstagram } from "./InstagramProvider";
import { ChipEstado, ChipFormato, ChipIdioma, PENDIENTE, cuandoTexto } from "./piezas";
import type { Resultados } from "./tipos";

function Lista({ items }: { items?: string[] }) {
  if (!items || items.length === 0) return <p className="secundario">{PENDIENTE}</p>;
  return (
    <ul className="ig-lista">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

function Bloque({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="tarjeta ig-dato">
      <h3 className="etiqueta">{titulo}</h3>
      {children}
    </section>
  );
}

function Pendientes({ items }: { items?: string[] }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="ig-pendientes">
      <p>
        <span className="ig-chip ig-estado">{PENDIENTE}</span>
      </p>
      <Lista items={items} />
    </div>
  );
}

/* ---------------- RUTINA ---------------- */

export function Rutina() {
  const { datos } = useInstagram();
  const filas = datos.rutina ?? [];
  const domingo = filas.find((f) => f.id === "rut-domingo");
  return (
    <div className="ig-seccion">
      <section className="tarjeta ig-destacado">
        <p className="etiqueta">Planificación</p>
        <p className="ig-grande">{domingo ? domingo.cuando : "Domingo, 18:00"}</p>
        <p className="secundario">Una vez por semana planificas con Claude la semana siguiente.</p>
      </section>
      {filas.length === 0 ? (
        <p className="secundario">{PENDIENTE}</p>
      ) : (
        <ul className="ig-rutina">
          {filas.map((f) => (
            <li key={f.id} className="tarjeta">
              <h3>{f.cuando}</h3>
              <div className="ig-rutina-columnas">
                <div className="ig-rol ig-rol-tu">
                  <p className="etiqueta">Tú</p>
                  <p>{f.tu ?? PENDIENTE}</p>
                </div>
                <div className="ig-rol ig-rol-claude">
                  <p className="etiqueta">Claude</p>
                  <p>{f.claude ?? PENDIENTE}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------------- ESTRATEGIA ---------------- */

export function Estrategia() {
  const { datos } = useInstagram();
  const e = datos.estrategia;
  if (!e) return <p className="secundario">{PENDIENTE}</p>;
  return (
    <div className="ig-rejilla">
      <Bloque titulo="Objetivo">
        <p>{e.objetivo ?? PENDIENTE}</p>
      </Bloque>
      <Bloque titulo="A quién le hablas">
        <p>{e.publico ?? PENDIENTE}</p>
      </Bloque>
      <Bloque titulo="Idiomas">
        <Lista items={e.idiomas} />
      </Bloque>
      <Bloque titulo="Tono">
        <p>{e.tono?.resumen ?? PENDIENTE}</p>
        <Pendientes items={e.tono?.pendiente} />
      </Bloque>
      <Bloque titulo="Tipos de contenido">
        <Lista items={e.tipos} />
        {e.ritmo && <p className="secundario">{e.ritmo}</p>}
      </Bloque>
      <Bloque titulo="Interacción">
        <p>{e.interaccion?.cuando ?? PENDIENTE}</p>
        <Lista items={e.interaccion?.reparto} />
        <Pendientes items={e.interaccion?.pendiente} />
      </Bloque>
      <Bloque titulo="Lo que no se dice">
        <Lista items={e.limites} />
      </Bloque>
      <Bloque titulo="Pruebas que puedes usar">
        <Lista items={e.pruebas} />
      </Bloque>
      {e.enlace && (
        <Bloque titulo="Enlace de la bio">
          <p>{e.enlace}</p>
        </Bloque>
      )}
    </div>
  );
}

/* ---------------- DESTACADAS ---------------- */

export function Destacadas() {
  const { datos } = useInstagram();
  const d = datos.destacadas;
  const lista = d?.lista ?? [];
  return (
    <div className="ig-seccion">
      {lista.length === 0 ? (
        <p className="secundario">{PENDIENTE}</p>
      ) : (
        <ul className="ig-rejilla">
          {lista.map((x) => (
            <li key={x.id} className="tarjeta ig-destacada">
              <div className="ig-destacada-cabeza">
                <h3>{x.nombre}</h3>
                <ChipEstado estado={x.estado} />
              </div>
              <dl className="ig-datos">
                <div>
                  <dt>Qué va dentro</dt>
                  <dd>{x.contenido ?? PENDIENTE}</dd>
                </div>
                <div>
                  <dt>Portada</dt>
                  <dd>{x.portada ?? PENDIENTE}</dd>
                </div>
                <div>
                  <dt>Cuándo</dt>
                  <dd>{x.cuando ?? PENDIENTE}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}
      <section className="tarjeta">
        <h3>Cómo crear una destacada</h3>
        {d?.comoCrear && d.comoCrear.length > 0 ? (
          <ol className="ig-pasos">
            {d.comoCrear.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
        ) : (
          <p className="secundario">{PENDIENTE}</p>
        )}
        {d?.aviso && <p className="ig-aviso-nota">{d.aviso}</p>}
      </section>
    </div>
  );
}

/* ---------------- DECISIONES ---------------- */

export function Decisiones() {
  const { datos, marcas, guardarDecision, hoy } = useInstagram();
  const lista = (datos.decisiones ?? []).filter((d) => d?.id);
  const ordenadas = [...lista].sort((a, b) => {
    const ra = marcas.decisiones[a.id]?.resuelta ? 1 : 0;
    const rb = marcas.decisiones[b.id]?.resuelta ? 1 : 0;
    return ra - rb || (a.para ?? "9999").localeCompare(b.para ?? "9999");
  });
  if (lista.length === 0) return <p className="secundario">No tienes nada que decidir ahora.</p>;
  return (
    <ul className="ig-decisiones">
      {ordenadas.map((d) => {
        const m = marcas.decisiones[d.id] ?? { respuesta: null, resuelta: false };
        const estado = m.resuelta ? "Resuelta" : !d.para ? "Sin fecha" : d.para < hoy ? "Vencida" : d.para === hoy ? "Para hoy" : `Para el ${fechaMuyCorta(d.para)}`;
        return (
          <li key={d.id} className={`tarjeta ig-decision${m.resuelta ? " resuelta" : ""}`}>
            <p className="ig-decision-estado">
              <span className={`ig-chip ig-plazo${estado === "Vencida" || estado === "Para hoy" ? " urgente" : ""}`}>{estado}</span>
              {d.antes && <span className="secundario">{d.antes}</span>}
            </p>
            <h3>{d.pregunta}</h3>
            {d.nota && <p className="secundario">{d.nota}</p>}
            {d.opciones && d.opciones.length > 0 ? (
              <div className="ig-opciones" role="radiogroup" aria-label={d.pregunta}>
                {d.opciones.map((o) => (
                  <button
                    key={o}
                    type="button"
                    role="radio"
                    aria-checked={m.respuesta === o}
                    className={m.respuesta === o ? "elegida" : ""}
                    onClick={() => guardarDecision(d.id, { respuesta: o, resuelta: true })}
                  >
                    {o}
                  </button>
                ))}
              </div>
            ) : (
              <RespuestaLibre id={d.id} respuesta={m.respuesta} guardar={guardarDecision} />
            )}
            {m.resuelta && (
              <button type="button" className="enlace-boton" onClick={() => guardarDecision(d.id, { respuesta: null, resuelta: false })}>
                Volver a dejarla sin resolver
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function RespuestaLibre({
  id,
  respuesta,
  guardar,
}: {
  id: string;
  respuesta: string | null;
  guardar: (id: string, c: { respuesta?: string | null; resuelta?: boolean }) => void;
}) {
  const [texto, setTexto] = useState(respuesta ?? "");
  useEffect(() => setTexto(respuesta ?? ""), [respuesta]);
  return (
    <div className="campo">
      <label htmlFor={`dec-${id}`}>Tu respuesta</label>
      <textarea id={`dec-${id}`} className="control" rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} />
      <div className="ig-acciones">
        <button type="button" className="boton" disabled={!texto.trim()} onClick={() => guardar(id, { respuesta: texto.trim(), resuelta: true })}>
          Guardar respuesta
        </button>
      </div>
    </div>
  );
}

/* ---------------- RESULTADOS ---------------- */

const CAMPOS: { campo: keyof Resultados; nombre: string }[] = [
  { campo: "visualizaciones", nombre: "Visualizaciones" },
  { campo: "guardados", nombre: "Guardados" },
  { campo: "compartidos", nombre: "Compartidos" },
  { campo: "mensajes", nombre: "Mensajes" },
  { campo: "seguidores", nombre: "Seguidores nuevos" },
];

export function ResultadosVista() {
  const { piezas } = useInstagram();
  const conDia = piezas.filter((p) => p.estado !== "idea");
  return (
    <div className="ig-seccion">
      <p className="secundario ig-intro">Los miras en Instagram y los escribes aquí a mano. Déjalos vacíos si no los sabes: nada se calcula solo.</p>
      {conDia.length === 0 ? (
        <p className="secundario">{PENDIENTE}</p>
      ) : (
        <ul className="ig-resultados">
          {conDia.map((p) => (
            <li key={p.id} className="tarjeta ig-resultado">
              <div className="ig-pieza-fila">
                <ChipFormato formato={p.formato} />
                <ChipIdioma idioma={p.idioma} />
                <span className="secundario">{cuandoTexto(p)}</span>
              </div>
              <h3>
                <Link to={`/instagram/${encodeURIComponent(p.id)}`}>{p.titulo ?? PENDIENTE}</Link>
              </h3>
              <FormularioResultados piezaId={p.id} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FormularioResultados({ piezaId }: { piezaId: string }) {
  const { marcas, guardarResultados } = useInstagram();
  const guardados = marcas.resultados[piezaId];
  const [valores, setValores] = useState<Record<string, string>>({});
  const [guardado, setGuardado] = useState(false);

  useEffect(() => {
    setValores(Object.fromEntries(CAMPOS.map(({ campo }) => [campo, guardados?.[campo] == null ? "" : String(guardados[campo])])));
  }, [guardados]);

  async function alSalir(campo: keyof Resultados) {
    const texto = (valores[campo] ?? "").trim();
    const nuevo = texto === "" ? null : Number(texto);
    if (nuevo !== null && (!Number.isInteger(nuevo) || nuevo < 0)) return;
    if ((guardados?.[campo] ?? null) === nuevo) return;
    if (await guardarResultados(piezaId, { [campo]: nuevo })) {
      setGuardado(true);
      setTimeout(() => setGuardado(false), 2000);
    }
  }

  return (
    <div className="ig-numeros">
      {CAMPOS.map(({ campo, nombre }) => (
        <div key={campo} className="campo">
          <label htmlFor={`res-${piezaId}-${campo}`}>{nombre}</label>
          <input
            id={`res-${piezaId}-${campo}`}
            className="control"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            placeholder="Pendiente"
            value={valores[campo] ?? ""}
            onChange={(e) => setValores((v) => ({ ...v, [campo]: e.target.value }))}
            onBlur={() => void alSalir(campo)}
          />
        </div>
      ))}
      <p className="ig-guardado" role="status">
        {guardado ? "Guardado ✓" : ""}
      </p>
    </div>
  );
}
