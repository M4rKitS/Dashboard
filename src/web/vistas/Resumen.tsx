import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { AvisoError } from "../componentes/AvisoError";
import { Cabecera } from "../componentes/Cabecera";
import { Contador } from "../componentes/Contador";
import { DialogoEmbudo, DialogoTarea, DialogoTarifas } from "../componentes/Dialogos";
import { useDatos } from "../datos/DatosProvider";
import type { Tarea } from "../datos/tipos";
import { fechaCorta, hoyISO, mesActual } from "../lib/fechas";
import { POR_ANADIR } from "../lib/texto";
import { Analisis } from "./Analisis";
import "./Resumen.css";

interface CifraProps {
  etiqueta: string;
  valor: ReactNode;
  nota: string;
}

function Cifra({ etiqueta, valor, nota }: CifraProps) {
  return (
    <div className="tarjeta cifra">
      <p className="etiqueta">{etiqueta}</p>
      <p className="cifra-valor">{valor}</p>
      <p className="secundario">{nota}</p>
    </div>
  );
}

export function Resumen() {
  const { datos, marcarTarea } = useDatos();
  const { embudo, tarifas, tarjetas, tareasSemana } = datos;
  // Ventana abierta: tarea nueva o editada, cifras del embudo o tarifas.
  const [ventana, setVentana] = useState<{ tipo: "tarea"; tarea?: Tarea } | { tipo: "embudo" } | { tipo: "tarifas" } | null>(null);
  const hoy = hoyISO(datos.ajustes.zonaHoraria);
  const proximos = datos.recordatorios.filter((r) => !r.hecho && r.fecha >= hoy).slice(0, 4);
  const hechas = tareasSemana.filter((t) => t.hecha).length;

  const clientes = datos.proyectos.filter((p) => p.tipo === "cliente");
  // Una web entregada no convierte al prospecto en cliente: se muestran por separado.
  const entregadas = tarjetas.filter((t) => t.etapa === "Entregado").map((t) => t.nombre);

  return (
    <>
      <Cabecera
        etiqueta={mesActual(datos.ajustes.zonaHoraria)}
        titulo="Todo tu trabajo, de un *vistazo*"
        subtitulo="Clientes, prospección, webs y proyectos propios en una sola pantalla."
      />

      <AvisoError />
      {ventana?.tipo === "tarea" && <DialogoTarea tarea={ventana.tarea} onCerrar={() => setVentana(null)} />}
      {ventana?.tipo === "embudo" && <DialogoEmbudo onCerrar={() => setVentana(null)} />}
      {ventana?.tipo === "tarifas" && <DialogoTarifas onCerrar={() => setVentana(null)} />}

      <section aria-label="Cifras" className="cifras">
        <Cifra
          etiqueta="Clientes"
          valor={<Contador n={clientes.length} />}
          nota={clientes.length ? clientes.map((c) => c.nombre).join(" y ") : POR_ANADIR}
        />
        <Cifra etiqueta="En seguimiento" valor={<Contador n={tarjetas.length} />} nota="clientes y prospectos" />
        <Cifra
          etiqueta="Webs entregadas"
          valor={<Contador n={entregadas.length} />}
          nota={entregadas.length ? entregadas.join(" y ") : POR_ANADIR}
        />
        <Cifra
          etiqueta="Demos hechas"
          valor={embudo ? <><Contador n={embudo.demosHechas} /> / {embudo.demosCiclo}</> : POR_ANADIR}
          nota="del ciclo actual"
        />
        <Cifra
          etiqueta="Sin web"
          valor={embudo ? <Contador n={embudo.sinWeb} /> : POR_ANADIR}
          nota={embudo ? `de ${embudo.listadas} empresas listadas` : "empresas listadas"}
        />
        <Cifra etiqueta="Cobrado" valor="[ ]" nota="por añadir" />
      </section>
      <div className="acciones cifras-acciones">
        <button type="button" className="enlace-boton" onClick={() => setVentana({ tipo: "embudo" })}>
          {embudo ? "Editar las cifras del embudo" : "Añadir cifras del embudo"}
        </button>
      </div>

      <div className="resumen-cuerpo">
        <section className="tarjeta semana" aria-labelledby="semana-titulo">
          <div className="semana-cabecera">
            <div>
              <h2 id="semana-titulo" className="etiqueta">
                Esta semana
              </h2>
              <p className="secundario semana-cuenta">
                {hechas} de {tareasSemana.length} hechas
              </p>
            </div>
            <button type="button" className="boton boton-pequeno" onClick={() => setVentana({ tipo: "tarea" })}>
              Nueva tarea
            </button>
          </div>
          <div className="progreso" role="progressbar" aria-label="Tareas hechas" aria-valuemin={0} aria-valuemax={tareasSemana.length} aria-valuenow={hechas}>
            <span style={{ width: `${tareasSemana.length ? (hechas / tareasSemana.length) * 100 : 0}%` }} />
          </div>
          {tareasSemana.length === 0 ? (
            <p className="secundario">{POR_ANADIR} Todavía no hay tareas esta semana.</p>
          ) : (
            <ul>
              {tareasSemana.map((t) => (
                <li key={t.id}>
                  <label className="tarea">
                    <input type="checkbox" checked={t.hecha} onChange={(e) => void marcarTarea(t.id, e.target.checked)} />
                    <span>
                      <span className="tarea-titulo">{t.titulo}</span>
                      {t.contexto && <span className="secundario tarea-contexto">{t.contexto}</span>}
                    </span>
                  </label>
                  <button type="button" className="enlace-boton tarea-editar" onClick={() => setVentana({ tipo: "tarea", tarea: t })}>
                    Editar
                    <span className="solo-lector"> {t.titulo}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="resumen-lateral">
          <section className="tarjeta" aria-labelledby="recordatorios-titulo">
            <h2 id="recordatorios-titulo" className="etiqueta">
              Próximos recordatorios
            </h2>
            {proximos.length === 0 ? (
              <p className="resumen-texto">Aún no hay ninguno. Se crean con fecha, hora y repetición.</p>
            ) : (
              <ul className="resumen-proximos">
                {proximos.map((r) => (
                  <li key={r.id}>
                    <span className="tarea-titulo">{r.titulo}</span>
                    <span className="secundario tarea-contexto">
                      {fechaCorta(r.fecha)}
                      {r.hora && ` · ${r.hora}`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <Link className="boton" to="/recordatorios">
              Ir a recordatorios
            </Link>
          </section>

          <section className="tarjeta oscura" aria-labelledby="tarifas-titulo">
            <h2 id="tarifas-titulo" className="etiqueta clara">
              Tarifas de referencia
            </h2>
            <dl className="tarifas">
              <div>
                <dt>Landing sencilla</dt>
                <dd className="tarifa-detalle">Una página, lista para compartir</dd>
                <dd className="tarifa-precio">
                  <span>Desde</span> {tarifas ? `${tarifas.landing} €` : POR_ANADIR}
                </dd>
              </div>
              <div>
                <dt>Mantenimiento mensual</dt>
                <dd className="tarifa-detalle">Cambios, actualizaciones y copias</dd>
                <dd className="tarifa-precio">
                  <span>Desde</span> {tarifas ? `${tarifas.mantenimientoMes} €/mes` : POR_ANADIR}
                </dd>
              </div>
            </dl>
            {tarifas && <p>Pago: {tarifas.pago}.</p>}
            <button type="button" className="boton-claro boton-pequeno tarifas-editar" onClick={() => setVentana({ tipo: "tarifas" })}>
              {tarifas ? "Editar tarifas" : "Añadir tarifas"}
            </button>
          </section>
        </div>
      </div>

      <Analisis />

      <section className="tarjeta ingresos" aria-labelledby="ingresos-titulo">
        <div>
          <h2 id="ingresos-titulo" className="etiqueta">
            Ingresos y facturación
          </h2>
          <p className="secundario resumen-texto">
            Aquí irán los cobros por cliente y las cuotas de mantenimiento. Todavía no hay datos reales, así que
            queda como espacio reservado.
          </p>
        </div>
        <div className="ingresos-huecos">
          <p>[por añadir] Cobrado este mes</p>
          <p>[por añadir] Mantenimientos activos</p>
        </div>
      </section>
    </>
  );
}
