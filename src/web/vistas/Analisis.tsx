import { useDatos } from "../datos/DatosProvider";
import { CANALES, MOTIVOS_RECHAZO } from "../datos/tipos";
import { nombreCanal, nombreMotivo } from "../lib/opciones";
import "./Analisis.css";

interface Fila {
  clave: string;
  nombre: string;
  total: number;
  /** Solo en canales: cuántos de ese canal ya son clientes. */
  clientes?: number;
}

function Barras({ filas, vacio, detalle }: { filas: Fila[]; vacio: string; detalle?: (f: Fila) => string }) {
  const maximo = Math.max(1, ...filas.map((f) => f.total));
  if (filas.length === 0) return <p className="secundario">{vacio}</p>;
  return (
    <ul className="barras">
      {filas.map((f) => (
        <li key={f.clave}>
          <span className="barras-nombre">{f.nombre}</span>
          <span className="barras-pista" aria-hidden="true">
            <span style={{ width: `${(f.total / maximo) * 100}%` }} />
          </span>
          <span className="barras-valor">
            {f.total}
            {detalle && <span className="secundario"> {detalle(f)}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

// Qué canal trae clientes y por qué te dicen que no. Sale de lo que apuntas en cada tarjeta.
export function Analisis() {
  const { datos } = useDatos();
  const { tarjetas, proyectos } = datos;
  const esCliente = (proyectoId: string | null) => proyectos.find((p) => p.id === proyectoId)?.tipo === "cliente";

  const canales: Fila[] = CANALES.map((c) => {
    const delCanal = tarjetas.filter((t) => t.canal === c);
    return { clave: c, nombre: nombreCanal[c], total: delCanal.length, clientes: delCanal.filter((t) => esCliente(t.proyectoId)).length };
  })
    .filter((f) => f.total > 0)
    .sort((a, b) => b.total - a.total);
  const sinCanal = tarjetas.filter((t) => !t.canal).length;

  const motivos: Fila[] = MOTIVOS_RECHAZO.map((m) => ({
    clave: m,
    nombre: nombreMotivo[m],
    total: tarjetas.filter((t) => t.motivoRechazo === m).length,
  }))
    .filter((f) => f.total > 0)
    .sort((a, b) => b.total - a.total);
  const rechazadas = motivos.reduce((suma, f) => suma + f.total, 0);

  return (
    <section className="tarjeta analisis" aria-labelledby="analisis-titulo">
      <h2 id="analisis-titulo" className="etiqueta">
        Qué te funciona
      </h2>
      <div className="analisis-columnas">
        <div>
          <h3 className="analisis-subtitulo">Por dónde llegan</h3>
          <Barras
            filas={canales}
            vacio="Aún no has apuntado el canal de nadie. Se elige en la ficha de cada tarjeta."
            detalle={(f) => `· ${f.clientes} ${f.clientes === 1 ? "cliente" : "clientes"}`}
          />
          {canales.length > 0 && sinCanal > 0 && <p className="secundario analisis-pie">{sinCanal} sin apuntar</p>}
        </div>
        <div>
          <h3 className="analisis-subtitulo">Por qué te rechazan</h3>
          <Barras filas={motivos} vacio="Todavía no hay rechazos apuntados. Se elige el motivo en la ficha de la tarjeta." />
          {rechazadas > 0 && <p className="secundario analisis-pie">{rechazadas} {rechazadas === 1 ? "rechazo" : "rechazos"} en total</p>}
        </div>
      </div>
    </section>
  );
}
