import { useState } from "react";
import { AvisoError } from "../componentes/AvisoError";
import { Cabecera } from "../componentes/Cabecera";
import { DialogoEvento, DialogoRecordatorio } from "../componentes/Dialogos";
import { useDatos } from "../datos/DatosProvider";
import type { Evento, Recordatorio } from "../datos/tipos";
import { hoyISO } from "../lib/fechas";
import { nombreEvento } from "../lib/opciones";
import "./Calendario.css";

const diasSemana = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

function dosCifras(n: number): string {
  return String(n).padStart(2, "0");
}

/** Celdas del mes: semanas completas de lunes a domingo, con los días de relleno de los meses vecinos. */
function celdasDelMes(anio: number, mes: number) {
  const primero = new Date(Date.UTC(anio, mes, 1));
  const desfase = (primero.getUTCDay() + 6) % 7; // lunes = 0
  const total = Math.ceil((desfase + new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate()) / 7) * 7;
  return Array.from({ length: total }, (_, i) => {
    const fecha = new Date(Date.UTC(anio, mes, 1 - desfase + i));
    const iso = `${fecha.getUTCFullYear()}-${dosCifras(fecha.getUTCMonth() + 1)}-${dosCifras(fecha.getUTCDate())}`;
    return { iso, dia: fecha.getUTCDate(), delMes: fecha.getUTCMonth() === mes };
  });
}

const largo = (iso: string) =>
  new Intl.DateTimeFormat("es", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

export function Calendario() {
  const { datos } = useDatos();
  const hoy = hoyISO(datos.ajustes.zonaHoraria);
  const [anio, setAnio] = useState(Number(hoy.slice(0, 4)));
  const [mes, setMes] = useState(Number(hoy.slice(5, 7)) - 1);
  // Día elegido en el propio calendario: «Añadir» lo usa como fecha.
  const [elegido, setElegido] = useState(hoy);
  const [ventana, setVentana] = useState<
    { tipo: "evento"; evento?: Evento } | { tipo: "aviso"; recordatorio: Recordatorio } | null
  >(null);

  const celdas = celdasDelMes(anio, mes);
  const semanas = Array.from({ length: celdas.length / 7 }, (_, i) => celdas.slice(i * 7, i * 7 + 7));
  const titulo = new Intl.DateTimeFormat("es", { month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(anio, mes, 1)))
    .replace(" de ", " ");

  const pasos = datos.tarjetas.filter((t) => t.fechaSiguiente && t.siguiente);
  const delDia = (iso: string) => ({
    eventos: datos.eventos.filter((e) => e.fecha === iso),
    avisos: datos.recordatorios.filter((r) => r.fecha === iso && !r.hecho),
    pasos: pasos.filter((t) => t.fechaSiguiente === iso),
  });
  const delElegido = delDia(elegido);
  const vacioElegido = delElegido.eventos.length + delElegido.avisos.length + delElegido.pasos.length === 0;

  const irA = (anioNuevo: number, mesNuevo: number) => {
    const nueva = new Date(Date.UTC(anioNuevo, mesNuevo, 1));
    setAnio(nueva.getUTCFullYear());
    setMes(nueva.getUTCMonth());
  };

  const elegir = (iso: string) => {
    setElegido(iso);
    // Pulsar un día de un mes vecino lleva el calendario a ese mes.
    if (Number(iso.slice(5, 7)) - 1 !== mes) irA(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1);
  };

  return (
    <>
      <Cabecera etiqueta="Calendario" titulo="Tu agenda, *día* a día" subtitulo="Elige un día y pulsa Añadir. Los siguientes pasos con fecha aparecen solos." />
      <AvisoError />
      {ventana?.tipo === "evento" && <DialogoEvento evento={ventana.evento} fecha={elegido} onCerrar={() => setVentana(null)} />}
      {ventana?.tipo === "aviso" && <DialogoRecordatorio recordatorio={ventana.recordatorio} onCerrar={() => setVentana(null)} />}

      <div className="calendario-cuerpo">
        <section className="tarjeta" aria-labelledby="mes-titulo">
          <div className="calendario-barra">
            <button type="button" className="boton-claro" aria-label="Mes anterior" onClick={() => irA(anio, mes - 1)}>
              ←
            </button>
            <h2 id="mes-titulo" className="calendario-mes" aria-live="polite">
              {titulo.charAt(0).toUpperCase() + titulo.slice(1)}
            </h2>
            <button type="button" className="boton-claro" aria-label="Mes siguiente" onClick={() => irA(anio, mes + 1)}>
              →
            </button>
            <button
              type="button"
              className="boton-claro"
              onClick={() => {
                irA(Number(hoy.slice(0, 4)), Number(hoy.slice(5, 7)) - 1);
                setElegido(hoy);
              }}
            >
              Hoy
            </button>
            <button type="button" className="boton calendario-nuevo" onClick={() => setVentana({ tipo: "evento" })}>
              Añadir
            </button>
          </div>

          <div className="tabla-caja">
            <table className="calendario">
              <caption className="solo-lector">Calendario de {titulo}. Hora de {datos.ajustes.zonaHoraria}.</caption>
              <thead>
                <tr>
                  {diasSemana.map((d) => (
                    <th key={d} scope="col">
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {semanas.map((semana) => (
                  <tr key={semana[0]?.iso}>
                    {semana.map((c) => {
                      const d = delDia(c.iso);
                      return (
                        <td
                          key={c.iso}
                          className={`${c.delMes ? "" : "fuera "}${c.iso === elegido ? "elegido" : ""}`}
                          aria-current={c.iso === hoy ? "date" : undefined}
                          onClick={() => elegir(c.iso)}
                        >
                          <button type="button" className={`dia${c.iso === hoy ? " hoy" : ""}`} aria-pressed={c.iso === elegido} aria-label={largo(c.iso)}>
                            {c.dia}
                          </button>
                          {d.eventos.map((e) => (
                            <span key={e.id} className={`evento ${e.tipo}`}>
                              {e.hora && `${e.hora} `}
                              {e.titulo}
                            </span>
                          ))}
                          {d.avisos.map((r) => (
                            <span key={r.id} className="evento aviso-cal">
                              {r.hora && `${r.hora} `}
                              {r.titulo}
                            </span>
                          ))}
                          {d.pasos.map((t) => (
                            <span key={t.id} className="evento paso">
                              {t.nombre}
                            </span>
                          ))}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul aria-label="Leyenda" className="leyenda">
            <li className="evento llamada">Llamada</li>
            <li className="evento reunion">Reunión</li>
            <li className="evento entrega">Entrega</li>
            <li className="evento demo">Demo</li>
            <li className="evento otro">Otro</li>
            <li className="evento aviso-cal">Recordatorio</li>
            <li className="evento paso">Paso del seguimiento</li>
          </ul>
        </section>

        <aside className="tarjeta dia-detalle" aria-labelledby="dia-titulo" aria-live="polite">
          <p className="etiqueta">{elegido === hoy ? "Hoy" : "Día elegido"}</p>
          <h2 id="dia-titulo">{largo(elegido)}</h2>
          {vacioElegido ? (
            <p className="secundario">Nada este día. Pulsa «Añadir» para crear algo.</p>
          ) : (
            <ul className="dia-lista">
              {delElegido.eventos.map((e) => (
                <li key={e.id}>
                  <button type="button" className="dia-item" onClick={() => setVentana({ tipo: "evento", evento: e })}>
                    <span className={`evento ${e.tipo}`}>{nombreEvento[e.tipo]}</span>
                    <span className="dia-item-titulo">{e.titulo}</span>
                    <span className="secundario">{e.hora ? `${e.hora}${e.horaFin ? `–${e.horaFin}` : ""}` : "Todo el día"}</span>
                  </button>
                </li>
              ))}
              {delElegido.avisos.map((r) => (
                <li key={r.id}>
                  <button type="button" className="dia-item" onClick={() => setVentana({ tipo: "aviso", recordatorio: r })}>
                    <span className="evento aviso-cal">Recordatorio</span>
                    <span className="dia-item-titulo">{r.titulo}</span>
                    <span className="secundario">{r.hora ?? "Todo el día"}</span>
                  </button>
                </li>
              ))}
              {delElegido.pasos.map((t) => (
                <li key={t.id} className="dia-item dia-paso">
                  <span className="evento paso">Seguimiento</span>
                  <span className="dia-item-titulo">{t.nombre}</span>
                  <span className="secundario">{t.siguiente}</span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </>
  );
}
