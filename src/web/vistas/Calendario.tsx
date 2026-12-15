import { useState } from "react";
import { Cabecera } from "../componentes/Cabecera";
import { useDatos } from "../datos/DatosProvider";
import { hoyISO } from "../lib/fechas";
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

  const celdas = celdasDelMes(anio, mes);
  const semanas = Array.from({ length: celdas.length / 7 }, (_, i) => celdas.slice(i * 7, i * 7 + 7));
  const titulo = new Intl.DateTimeFormat("es", { month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(anio, mes, 1)))
    .replace(" de ", " ");

  // Los siguientes pasos del seguimiento que tengan fecha aparecen solos en el calendario.
  const pasos = datos.tarjetas.filter((t) => t.fechaSiguiente && t.siguiente);
  const pasosDelDia = (iso: string) => pasos.filter((t) => t.fechaSiguiente === iso);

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
        </div>
        <p className="secundario calendario-nota">
          Hora de {datos.ajustes.zonaHoraria}.
          {pasos.length === 0 && " Aún no hay eventos ni pasos con fecha. Los pasos con fecha aparecerán solos."}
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
          <li className="evento paso">Siguiente paso del seguimiento</li>
        </ul>
      </section>
    </>
  );
}
