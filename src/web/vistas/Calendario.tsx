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

export function Calendario() {
  const { datos } = useDatos();
  const hoy = hoyISO(datos.ajustes.zonaHoraria);
  const [anio, setAnio] = useState(Number(hoy.slice(0, 4)));
  const [mes, setMes] = useState(Number(hoy.slice(5, 7)) - 1);

  // Ventana abierta: evento nuevo (con fecha opcional), evento editado o recordatorio editado.
  const [ventana, setVentana] = useState<
    { tipo: "evento"; evento?: Evento; fecha?: string } | { tipo: "aviso"; recordatorio: Recordatorio } | null
  >(null);

  const celdas = celdasDelMes(anio, mes);
  const semanas = Array.from({ length: celdas.length / 7 }, (_, i) => celdas.slice(i * 7, i * 7 + 7));
  const titulo = new Intl.DateTimeFormat("es", { month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(anio, mes, 1)))
    .replace(" de ", " ");

  // Los siguientes pasos del seguimiento que tengan fecha aparecen solos en el calendario.
  const pasos = datos.tarjetas.filter((t) => t.fechaSiguiente && t.siguiente);
  const pasosDelDia = (iso: string) => pasos.filter((t) => t.fechaSiguiente === iso);

  const eventosDelDia = (iso: string) => datos.eventos.filter((e) => e.fecha === iso);
  const avisosDelDia = (iso: string) => datos.recordatorios.filter((r) => r.fecha === iso && !r.hecho);

  const mover = (delta: number) => {
    const nueva = new Date(Date.UTC(anio, mes + delta, 1));
    setAnio(nueva.getUTCFullYear());
    setMes(nueva.getUTCMonth());
  };

  return (
    <>
      <Cabecera
        etiqueta="Calendario"
        subtitulo="Llamadas, reuniones, entregas y demos, junto a los siguientes pasos con fecha del seguimiento."
      />

      <AvisoError />
      {ventana?.tipo === "evento" && <DialogoEvento evento={ventana.evento} fecha={ventana.fecha} onCerrar={() => setVentana(null)} />}
      {ventana?.tipo === "aviso" && <DialogoRecordatorio recordatorio={ventana.recordatorio} onCerrar={() => setVentana(null)} />}

      <section className="tarjeta" aria-labelledby="mes-titulo">
        <div className="calendario-barra">
          <button type="button" className="boton-claro" aria-label="Mes anterior" onClick={() => mover(-1)}>
            ←
          </button>
          <h2 id="mes-titulo" className="calendario-mes" aria-live="polite">
            {titulo.charAt(0).toUpperCase() + titulo.slice(1)}
          </h2>
          <button type="button" className="boton-claro" aria-label="Mes siguiente" onClick={() => mover(1)}>
            →
          </button>
          <button
            type="button"
            className="boton-claro"
            onClick={() => {
              setAnio(Number(hoy.slice(0, 4)));
              setMes(Number(hoy.slice(5, 7)) - 1);
            }}
          >
            Hoy
          </button>
          <button type="button" className="boton calendario-nuevo" onClick={() => setVentana({ tipo: "evento", fecha: hoy })}>
            Nuevo evento
          </button>
        </div>
        <p className="secundario calendario-nota">
          Hora de {datos.ajustes.zonaHoraria}.
          {pasos.length + datos.eventos.length === 0 && " Aún no hay eventos. Pulsa «Nuevo evento» o el + de un día."}
        </p>

        <div className="tabla-caja">
          <table className="calendario">
            <caption className="solo-lector">Calendario de {titulo}</caption>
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
                  {semana.map((c) => (
                    <td key={c.iso} className={c.delMes ? "" : "fuera"} aria-current={c.iso === hoy ? "date" : undefined}>
                      <span className={c.iso === hoy ? "dia hoy" : "dia"}>{c.dia}</span>
                      <button
                        type="button"
                        className="dia-anadir"
                        aria-label={`Añadir evento el ${c.dia} de ${titulo}`}
                        onClick={() => setVentana({ tipo: "evento", fecha: c.iso })}
                      >
                        +
                      </button>
                      {eventosDelDia(c.iso).map((e) => (
                        <button
                          key={e.id}
                          type="button"
                          className={`evento evento-boton ${e.tipo}`}
                          onClick={() => setVentana({ tipo: "evento", evento: e })}
                        >
                          {e.hora && `${e.hora} `}
                          {e.titulo}
                          <span className="solo-lector"> ({nombreEvento[e.tipo]}, editar)</span>
                        </button>
                      ))}
                      {avisosDelDia(c.iso).map((r) => (
                        <button key={r.id} type="button" className="evento evento-boton aviso-cal" onClick={() => setVentana({ tipo: "aviso", recordatorio: r })}>
                          {r.hora && `${r.hora} `}
                          {r.titulo}
                          <span className="solo-lector"> (recordatorio, editar)</span>
                        </button>
                      ))}
                      {pasosDelDia(c.iso).map((t) => (
                        <span key={t.id} className="evento paso">
                          {t.nombre}: {t.siguiente}
                        </span>
                      ))}
                    </td>
                  ))}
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
          <li className="evento paso">Siguiente paso del seguimiento</li>
        </ul>
      </section>
    </>
  );
}
