import { useState } from "react";
import { AvisoError } from "../componentes/AvisoError";
import { Cabecera } from "../componentes/Cabecera";
import { DialogoRecordatorio } from "../componentes/Dialogos";
import { useDatos } from "../datos/DatosProvider";
import type { Recordatorio } from "../datos/tipos";
import { fechaCorta, hoyISO } from "../lib/fechas";
import { nombreRepeticion } from "../lib/opciones";
import "./Recordatorios.css";

// Los avisos se guardan aquí. Los muestra como notificación del Mac scripts/avisos.mjs, que arranca con el servicio.
export function Recordatorios() {
  const { datos, guardar } = useDatos();
  const [ventana, setVentana] = useState<{ recordatorio?: Recordatorio } | null>(null);
  const hoy = hoyISO(datos.ajustes.zonaHoraria);
  const pendientes = datos.recordatorios.filter((r) => !r.hecho);
  const hechos = datos.recordatorios.filter((r) => r.hecho);
  const proyecto = (id: string | null) => datos.proyectos.find((p) => p.id === id)?.nombre;

  const fila = (r: Recordatorio) => (
    <li key={r.id} className="recordatorio">
      <label className="tarea">
        <input type="checkbox" checked={r.hecho} onChange={(e) => void guardar("PATCH", `/api/recordatorios/${r.id}`, { hecho: e.target.checked })} />
        <span>
          <span className="tarea-titulo">{r.titulo}</span>
          <span className="secundario tarea-contexto">
            {r.fecha < hoy && !r.hecho && "Vencido · "}
            {fechaCorta(r.fecha)}
            {r.hora && ` · ${r.hora}`}
            {r.repeticion !== "ninguna" && ` · ${nombreRepeticion[r.repeticion]}`}
            {proyecto(r.proyectoId) && ` · ${proyecto(r.proyectoId)}`}
          </span>
          {r.nota && <span className="secundario tarea-contexto">{r.nota}</span>}
        </span>
      </label>
      <button type="button" className="enlace-boton" onClick={() => setVentana({ recordatorio: r })}>
        Editar<span className="solo-lector"> {r.titulo}</span>
      </button>
    </li>
  );

  return (
    <>
      <Cabecera etiqueta="Recordatorios" titulo="Que nada se te *olvide*" subtitulo="Avisos con fecha, hora y repetición. Se pueden crear, cambiar y borrar." />
      <AvisoError />
      {ventana && <DialogoRecordatorio recordatorio={ventana.recordatorio} onCerrar={() => setVentana(null)} />}

      <div className="recordatorios-cuerpo">
        <section className="tarjeta" aria-labelledby="pendientes-titulo">
          <div className="seccion-cabecera">
            <h2 id="pendientes-titulo" className="etiqueta">
              Pendientes
            </h2>
            <button type="button" className="boton" onClick={() => setVentana({})}>
              Nuevo recordatorio
            </button>
          </div>
          {pendientes.length === 0 ? (
            <p className="recordatorios-vacio">No hay recordatorios pendientes.</p>
          ) : (
            <ul>{pendientes.map(fila)}</ul>
          )}
          {hechos.length > 0 && (
            <>
              <h3 className="etiqueta recordatorios-hechos">Hechos</h3>
              <ul>{hechos.map(fila)}</ul>
            </>
          )}
        </section>

        <section className="tarjeta oscura" aria-labelledby="aviso-titulo">
          <h2 id="aviso-titulo" className="etiqueta clara">
            Así llegará el aviso
          </h2>
          <div className="aviso">
            <p className="aviso-titulo">M4rKitS.dev</p>
            <p>Tienes un recordatorio pendiente.</p>
          </div>
          <p>Notificación del Mac a la hora indicada (a las 9:00 si no pones hora), sin nombres de clientes ni datos: solo un título genérico. Si lo marcas como hecho, deja de avisar.</p>
        </section>
      </div>
    </>
  );
}
