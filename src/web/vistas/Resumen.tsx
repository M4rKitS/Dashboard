import { useState } from "react";
import { Link } from "react-router";
import { Cabecera } from "../componentes/Cabecera";
import { datos } from "../datos/cargar";
import { mesActual } from "../lib/fechas";
import { POR_ANADIR } from "../lib/texto";
import "./Resumen.css";

interface CifraProps {
  etiqueta: string;
  valor: string;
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
  // Las casillas se marcan en esta sesión; en la Fase 2 se guardan en la base de datos.
  const [hechas, setHechas] = useState<Set<string>>(new Set());
  const { embudo, tarifas, tarjetas, tareasSemana } = datos;

  const clientes = datos.proyectos.filter((p) => p.tipo === "cliente");
  // Una web entregada no convierte al prospecto en cliente: se muestran por separado.
  const entregadas = tarjetas.filter((t) => t.etapa === "Entregado").map((t) => t.nombre);
  const alternar = (id: string) =>
    setHechas((previas) => {
      const nuevas = new Set(previas);
      if (nuevas.has(id)) nuevas.delete(id);
      else nuevas.add(id);
      return nuevas;
    });

  return (
    <>
      <Cabecera
        etiqueta={mesActual()}
        subtitulo="Clientes, prospección, webs y proyectos propios en una sola pantalla."
      />

      <section aria-label="Cifras" className="cifras">
        <Cifra
          etiqueta="Clientes"
          valor={String(clientes.length)}
          nota={clientes.length ? clientes.map((c) => c.nombre).join(" y ") : POR_ANADIR}
        />
        <Cifra etiqueta="En seguimiento" valor={String(tarjetas.length)} nota="clientes y prospectos" />
        <Cifra
          etiqueta="Webs entregadas"
          valor={String(entregadas.length)}
          nota={entregadas.length ? entregadas.join(" y ") : POR_ANADIR}
        />
        <Cifra
          etiqueta="Demos hechas"
          valor={embudo ? `${embudo.demosHechas} / ${embudo.demosCiclo}` : POR_ANADIR}
          nota="del ciclo actual"
        />
        <Cifra
          etiqueta="Sin web"
          valor={embudo ? String(embudo.sinWeb) : POR_ANADIR}
          nota={embudo ? `de ${embudo.listadas} empresas listadas` : "empresas listadas"}
        />
        <Cifra etiqueta="Cobrado" valor="[ ]" nota="por añadir" />
      </section>

      <div className="resumen-cuerpo">
        <section className="tarjeta semana" aria-labelledby="semana-titulo">
          <div className="semana-cabecera">
            <h2 id="semana-titulo" className="etiqueta">
              Esta semana
            </h2>
            <p className="secundario">
              {hechas.size} de {tareasSemana.length} hechas
            </p>
          </div>
          {tareasSemana.length === 0 ? (
            <p className="secundario">{POR_ANADIR} Todavía no hay tareas esta semana.</p>
          ) : (
            <ul>
              {tareasSemana.map((t) => (
                <li key={t.id}>
                  <label className="tarea">
                    <input type="checkbox" checked={hechas.has(t.id)} onChange={() => alternar(t.id)} />
                    <span>
                      <span className="tarea-titulo">{t.titulo}</span>
                      {t.contexto && <span className="secundario tarea-contexto">{t.contexto}</span>}
                    </span>
                  </label>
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
            <p className="resumen-texto">
              Aún no hay ninguno. Se crean desde cualquier tarjeta, evento o tarea, con fecha, hora y repetición.
            </p>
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
          </section>
        </div>
      </div>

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
