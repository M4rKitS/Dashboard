import { useMemo, useState } from "react";
import { Link } from "react-router";
import { cuadriculaMes, diaSemana, fechaLarga, lunesDe, mayuscula, nombreDia, primeroDelMes, sumarDias, sumarMeses, tituloMes } from "./fechas";
import { useInstagram } from "./InstagramProvider";
import { PENDIENTE, TarjetaPieza, nombreFormato } from "./piezas";
import { todasLasTareas, type TareaDia } from "./tareas";

type Modo = "semana" | "mes";

/** Una tarea del día en el calendario: tachada y con ✓ cuando ya está hecha. */
function TareaCal({ tarea, hecha }: { tarea: TareaDia; hecha: boolean }) {
  return (
    <li className={`ig-tarea-cal${hecha ? " hecha" : ""}`}>
      <span className="ig-tarea-cal-marca" aria-hidden="true">
        {hecha ? "✓" : ""}
      </span>
      {hecha && <span className="solo-lector">Hecha: </span>}
      <span className="ig-tarea-cal-texto">{tarea.texto}</span>
      {tarea.hora && <span className="ig-tarea-cal-hora">{tarea.hora}</span>}
    </li>
  );
}

export function CalendarioIg() {
  const { piezas, hoy, datos, marcas } = useInstagram();
  const [modo, setModo] = useState<Modo>("semana");
  const [ancla, setAncla] = useState(hoy);

  const porDia = (f: string) => piezas.filter((p) => p.cuando.fecha === f);

  const lunes = lunesDe(ancla);
  // Tareas del tramo que se ve (semana o mes), para tacharlas si ya están hechas.
  const cuadricula = cuadriculaMes(ancla);
  const desde = modo === "semana" ? lunes : (cuadricula[0] ?? lunes);
  const hasta = modo === "semana" ? sumarDias(lunes, 6) : (cuadricula[cuadricula.length - 1] ?? lunes);
  const tareas = useMemo(() => todasLasTareas(datos, piezas, desde, hasta), [datos, piezas, desde, hasta]);
  const tareasDe = (f: string) => tareas.filter((t) => t.fecha === f);
  const semana = Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i));
  const infoSemana = (datos.semanas ?? []).find((s) => s.desde && s.hasta && s.desde <= lunes && lunes <= s.hasta);
  const sinDia = piezas.filter((p) => !p.cuando.fecha && p.semana && p.semana >= lunes && p.semana <= sumarDias(lunes, 6));

  const mover = (n: number) => setAncla(modo === "semana" ? sumarDias(ancla, 7 * n) : sumarMeses(ancla, n));
  const titulo = modo === "semana" ? `${mayuscula(fechaLarga(semana[0] ?? ancla))} – ${fechaLarga(semana[6] ?? ancla)}` : tituloMes(ancla);

  return (
    <div className="ig-calendario">
      <div className="ig-barra">
        <div className="segmentos" role="group" aria-label="Tipo de vista">
          {(["semana", "mes"] as const).map((m) => (
            <button key={m} type="button" aria-pressed={modo === m} onClick={() => setModo(m)}>
              {mayuscula(m)}
            </button>
          ))}
        </div>
        <div className="ig-navegar">
          <button type="button" className="boton-claro" aria-label={modo === "semana" ? "Semana anterior" : "Mes anterior"} onClick={() => mover(-1)}>
            ←
          </button>
          <button type="button" className="boton-claro" onClick={() => setAncla(hoy)}>
            Hoy
          </button>
          <button type="button" className="boton-claro" aria-label={modo === "semana" ? "Semana siguiente" : "Mes siguiente"} onClick={() => mover(1)}>
            →
          </button>
        </div>
      </div>

      <h2 className="ig-calendario-titulo" aria-live="polite">
        {titulo}
      </h2>
      {modo === "semana" && infoSemana && (
        <p className="secundario">
          {infoSemana.titulo ?? PENDIENTE}
          {infoSemana.estado ? ` · ${infoSemana.estado}` : ""}
          {infoSemana.nota ? `. ${infoSemana.nota}` : ""}
        </p>
      )}

      {modo === "semana" ? (
        <ol className="ig-semana">
          {semana.map((f) => {
            const delDia = porDia(f);
            const tareasDia = tareasDe(f);
            return (
              <li key={f} className={`ig-dia-semana${f === hoy ? " es-hoy" : ""}`}>
                <h3>
                  {mayuscula(fechaLarga(f))}
                  {f === hoy && <span className="ig-chip ig-hoy-chip">Hoy</span>}
                </h3>
                {delDia.length === 0 ? (
                  <p className="secundario">Nada publicado este día.</p>
                ) : (
                  <ul className="ig-piezas">
                    {delDia.map((p) => (
                      <li key={p.id}>
                        <TarjetaPieza pieza={p} />
                      </li>
                    ))}
                  </ul>
                )}
                {tareasDia.length > 0 && (
                  <ul className="ig-tareas-cal" aria-label="Tareas del día">
                    {tareasDia.map((t) => (
                      <TareaCal key={t.clave} tarea={t} hecha={!!marcas.tareas[t.clave]} />
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="ig-mes" role="grid" aria-label={tituloMes(ancla)}>
          {[1, 2, 3, 4, 5, 6, 0].map((d) => (
            <div key={d} role="columnheader" className="ig-mes-cabeza">
              {mayuscula(nombreDia(d)).slice(0, 3)}
            </div>
          ))}
          {cuadricula.map((f) => {
            const delDia = porDia(f);
            const tareasDia = tareasDe(f).filter((t) => !t.repetida);
            const fuera = f.slice(0, 7) !== primeroDelMes(ancla).slice(0, 7);
            return (
              <button
                key={f}
                type="button"
                role="gridcell"
                className={`ig-mes-dia${fuera ? " fuera" : ""}${f === hoy ? " es-hoy" : ""}${diaSemana(f) === 0 || diaSemana(f) === 6 ? " finde" : ""}`}
                aria-label={`${fechaLarga(f)}. ${delDia.length === 0 ? "Sin publicaciones" : delDia.map((p) => `${nombreFormato(p.formato)} ${p.idioma?.toUpperCase() ?? ""}`).join(", ")}`}
                onClick={() => {
                  setAncla(f);
                  setModo("semana");
                }}
              >
                <span className="ig-mes-numero">{Number(f.slice(8))}</span>
                {delDia.map((p) => (
                  <span key={p.id} className={`ig-mes-pieza ig-formato-${p.formato ?? "nada"}`}>
                    {nombreFormato(p.formato)}
                    {p.idioma ? ` ${p.idioma.toUpperCase()}` : ""}
                  </span>
                ))}
                {tareasDia.slice(0, 3).map((t) => (
                  <span key={t.clave} title={t.texto} className={`ig-mes-tarea${marcas.tareas[t.clave] ? " hecha" : ""}`}>
                    {marcas.tareas[t.clave] && <span className="solo-lector">Hecha: </span>}
                    {t.texto}
                  </span>
                ))}
                {tareasDia.length > 3 && <span className="ig-mes-tarea">+{tareasDia.length - 3} más</span>}
              </button>
            );
          })}
        </div>
      )}

      {sinDia.length > 0 && (
        <section className="tarjeta" aria-labelledby="ig-sindia">
          <h3 id="ig-sindia">Ideas sin día todavía</h3>
          <ul className="ig-piezas">
            {sinDia.map((p) => (
              <li key={p.id}>
                <TarjetaPieza pieza={p} mostrarDia />
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="ig-leyenda secundario">
        <strong>Reel</strong>, <strong>Carrusel</strong> e <strong>Historias</strong> llevan colores distintos. «Sale sola» es lo que ya has programado; «La subes tú» es lo que subes a mano.{" "}
        <Link to="/instagram?pestana=rutina">Ver la rutina</Link>
      </p>
    </div>
  );
}
