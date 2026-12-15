import { useSearchParams } from "react-router";
import { Cabecera } from "../componentes/Cabecera";
import { CalendarioIg } from "../instagram/CalendarioIg";
import { Hoy } from "../instagram/Hoy";
import { useInstagram } from "../instagram/InstagramProvider";
import { Decisiones, Destacadas, Estrategia, ResultadosVista, Rutina } from "../instagram/Secciones";
import "./Instagram.css";

const pestanas = [
  { id: "hoy", nombre: "Hoy" },
  { id: "calendario", nombre: "Calendario" },
  { id: "rutina", nombre: "Rutina" },
  { id: "estrategia", nombre: "Estrategia" },
  { id: "destacadas", nombre: "Destacadas" },
  { id: "decisiones", nombre: "Decisiones" },
  { id: "resultados", nombre: "Resultados" },
] as const;

type Id = (typeof pestanas)[number]["id"];

/** Estado de la lectura del JSON: si falla, lo dice con frases cortas y cómo arreglarlo. */
export function AvisoDatos() {
  const { carga, recargar } = useInstagram();
  if (carga.estado === "cargando") return <p className="secundario ig-cargando" role="status">Cargando…</p>;
  if (carga.estado === "ok") return null;
  return (
    <section className="tarjeta ig-problema" role="alert">
      <h2>{carga.estado === "json-invalido" ? "El archivo de Instagram tiene un fallo" : "No encuentro los datos de Instagram"}</h2>
      <p>{carga.mensaje}</p>
      {carga.ruta && (
        <p className="secundario">
          Archivo: <code>{carga.ruta}</code>
        </p>
      )}
      <p className="secundario">
        {carga.estado === "json-invalido"
          ? "Pídele al chat que gestiona la carpeta que lo revise. Aquí sigue lo último que se pudo leer."
          : "Comprueba que la carpeta de Instagram está en este Mac y que existe dashboard/instagram.json."}
      </p>
      <button type="button" className="boton" onClick={recargar}>
        Volver a probar
      </button>
    </section>
  );
}

export function Instagram() {
  const [params, setParams] = useSearchParams();
  const { carga, datos, modificado, recargar } = useInstagram();
  const pedida = params.get("pestana");
  const pestana: Id = pestanas.some((p) => p.id === pedida) ? (pedida as Id) : "hoy";
  const hayDatos = carga.estado === "ok" || Object.keys(datos).length > 0;

  return (
    <>
      <Cabecera
        etiqueta={`Instagram · ${datos.cuenta ?? "@m4rkits.dev"}`}
        titulo="Qué toca *hoy*"
        subtitulo="Todo lo de Instagram en un solo sitio. Empieza por Hoy."
      />
      <AvisoDatos />
      {hayDatos && (
        <>
          <div className="ig-pestanas-caja">
            <div role="tablist" aria-label="Apartados de Instagram" className="segmentos ig-pestanas">
              {pestanas.map((p) => (
                <button
                  key={p.id}
                  id={`ig-pestana-${p.id}`}
                  type="button"
                  role="tab"
                  aria-selected={pestana === p.id}
                  aria-controls={`ig-panel-${p.id}`}
                  onClick={() => setParams(p.id === "hoy" ? {} : { pestana: p.id }, { replace: true })}
                >
                  {p.nombre}
                </button>
              ))}
            </div>
          </div>
          <div role="tabpanel" id={`ig-panel-${pestana}`} aria-labelledby={`ig-pestana-${pestana}`} className="pestana-cuerpo">
            {pestana === "hoy" && <Hoy />}
            {pestana === "calendario" && <CalendarioIg />}
            {pestana === "rutina" && <Rutina />}
            {pestana === "estrategia" && <Estrategia />}
            {pestana === "destacadas" && <Destacadas />}
            {pestana === "decisiones" && <Decisiones />}
            {pestana === "resultados" && <ResultadosVista />}
          </div>
          <p className="ig-actualizado secundario">
            {modificado ? `Datos leídos de instagram.json (cambiado el ${new Date(modificado).toLocaleString("es", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Madrid" })}). ` : ""}
            Se refrescan solos.{" "}
            <button type="button" className="enlace-boton" onClick={recargar}>
              Actualizar ahora
            </button>
          </p>
        </>
      )}
    </>
  );
}
