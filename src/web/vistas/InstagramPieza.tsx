import { useState } from "react";
import { Link, useParams } from "react-router";
import { Cabecera } from "../componentes/Cabecera";
import { fechaLarga, mayuscula } from "../instagram/fechas";
import { useInstagram } from "../instagram/InstagramProvider";
import { BotonCopiar, Casilla, ChipEstado, ChipFormato, ChipIdioma, ChipPublicacion, Medio, PENDIENTE, textoPublicacion, urlArchivo } from "../instagram/piezas";
import type { Historia } from "../instagram/tipos";
import { AvisoDatos } from "./Instagram";
import "./Instagram.css";

/** Ficha de una publicación: vista previa, texto para copiar, pasos, pegatinas y carpeta. */
export function InstagramPieza() {
  const { id = "" } = useParams();
  const { carga, piezas, tareas, hoy, carpeta, marcas } = useInstagram();
  const pieza = piezas.find((p) => p.id === id);

  if (!pieza) {
    return (
      <>
        <Cabecera etiqueta="Instagram" titulo="Publicación sin *encontrar*" subtitulo="Puede que el archivo de datos haya cambiado." />
        <AvisoDatos />
        {carga.estado === "ok" && (
          <Link className="boton-claro ig-volver" to="/instagram">
            ← Volver a Instagram
          </Link>
        )}
      </>
    );
  }

  const suyas = tareas.filter((t) => t.piezaId === pieza.id);
  const imagenes = pieza.archivos?.imagenes ?? [];
  const completa = pieza.carpeta ? (carpeta ? `${carpeta}/${pieza.carpeta}` : pieza.carpeta) : null;
  const pegatinas = (pieza.historias ?? []).filter((h) => h.pegatina);
  const cuando = pieza.cuando.fecha ? `${mayuscula(fechaLarga(pieza.cuando.fecha))}${pieza.cuando.hora ? ` · ${pieza.cuando.hora} (hora de España)` : ""}` : "Sin día todavía";

  return (
    <>
      <Cabecera etiqueta="Ficha de publicación" titulo={pieza.titulo ?? "Publicación"} subtitulo={cuando} />
      <div className="ig-acciones ig-volver">
        <Link className="boton-claro" to="/instagram">
          ← Volver a Instagram
        </Link>
        <Link className="boton-claro" to="/instagram?pestana=calendario">
          Ver calendario
        </Link>
      </div>

      <div className="ig-ficha">
        <div className="ig-ficha-principal">
          <section className="tarjeta ig-dato" aria-label="Resumen">
            <div className="ig-pieza-fila">
              <ChipFormato formato={pieza.formato} />
              <ChipIdioma idioma={pieza.idioma} />
              <ChipEstado estado={pieza.estado} />
              <ChipPublicacion publicacion={pieza.publicacion} />
            </div>
            <p>{textoPublicacion(pieza.publicacion)}</p>
            {pieza.tipo && <p className="secundario">Tipo: {pieza.tipo}</p>}
            {pieza.notas && <p className="secundario">{pieza.notas}</p>}
          </section>

          {suyas.length > 0 && (
            <section className="tarjeta ig-dato" aria-labelledby="ig-f-tareas">
              <h3 id="ig-f-tareas">Lo que tienes que hacer</h3>
              <ul className="ig-tareas">
                {suyas.map((t) => (
                  <li key={t.clave}>
                    <Casilla tarea={t} hoy={hoy} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {pieza.texto && (
            <section className="tarjeta ig-dato" aria-labelledby="ig-f-texto">
              <h3 id="ig-f-texto">Texto del post</h3>
              <pre className="ig-texto">{pieza.texto}</pre>
              <div className="ig-acciones">
                <BotonCopiar texto={pieza.texto} etiqueta="Copiar el texto" clase="boton" />
              </div>
            </section>
          )}

          {(pieza.instrucciones ?? []).length > 0 && (
            <section className="tarjeta ig-dato" aria-labelledby="ig-f-pasos">
              <h3 id="ig-f-pasos">Paso a paso</h3>
              <ol className="ig-pasos">
                {(pieza.instrucciones ?? []).map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ol>
            </section>
          )}

          {pegatinas.length > 0 && (
            <section className="tarjeta ig-dato" aria-labelledby="ig-f-pegatinas">
              <h3 id="ig-f-pegatinas">Pegatinas</h3>
              <p className="secundario">Se añaden en Instagram, al subir cada historia.</p>
              <ul className="ig-pegatinas">
                {(pieza.historias ?? []).map((h) =>
                  h.pegatina ? (
                    <li key={h.archivo} className="ig-pegatina">
                      <p className="etiqueta">
                        {h.archivo} · {mayuscula(h.pegatina.tipo)}
                      </p>
                      {h.pegatina.pregunta && <p className="ig-pegatina-pregunta">{h.pegatina.pregunta}</p>}
                      {h.pegatina.opciones && h.pegatina.opciones.length > 0 && (
                        <ul className="ig-lista">
                          {h.pegatina.opciones.map((o, i) => (
                            <li key={o}>
                              {o}
                              {h.pegatina?.correcta === i && <strong> (correcta)</strong>}
                            </li>
                          ))}
                        </ul>
                      )}
                      {h.pegatina.donde && <p className="secundario">Dónde: {h.pegatina.donde}</p>}
                      {h.pegatina.pregunta && <BotonCopiar texto={h.pegatina.pregunta} etiqueta="Copiar la pregunta" />}
                    </li>
                  ) : null,
                )}
              </ul>
            </section>
          )}

          {pieza.compartir?.texto && (
            <section className="tarjeta ig-dato" aria-labelledby="ig-f-compartir">
              <h3 id="ig-f-compartir">Compartir {pieza.compartir.que ?? "la publicación"} en historias</h3>
              <p>Escribe este texto:</p>
              <pre className="ig-texto">{pieza.compartir.texto}</pre>
              <div className="ig-acciones">
                <BotonCopiar texto={pieza.compartir.texto} etiqueta="Copiar el texto" />
              </div>
            </section>
          )}

          <section className="tarjeta ig-dato" aria-labelledby="ig-f-carpeta">
            <h3 id="ig-f-carpeta">Carpeta</h3>
            {completa ? (
              <>
                <code className="ig-ruta">{completa}</code>
                <div className="ig-acciones">
                  <BotonCopiar texto={completa} etiqueta="Copiar ruta" />
                </div>
              </>
            ) : (
              <p className="secundario">{PENDIENTE}</p>
            )}
          </section>

          <ResumenResultados marcado={marcas.resultados[pieza.id]} />
        </div>

        <aside className="ig-ficha-vista" aria-label="Vista previa">
          <h3 className="etiqueta">Vista previa</h3>
          <VistaPrevia video={pieza.archivos?.video} imagenes={imagenes} historias={pieza.historias ?? []} />
        </aside>
      </div>
    </>
  );
}

function ResumenResultados({ marcado }: { marcado?: { visualizaciones: number | null; guardados: number | null; compartidos: number | null; mensajes: number | null; seguidores: number | null } }) {
  const lleno = marcado && Object.values(marcado).some((v) => v !== null);
  return (
    <section className="tarjeta ig-dato" aria-labelledby="ig-f-res">
      <h3 id="ig-f-res">Resultados</h3>
      <p className="secundario">{lleno ? "Ya has apuntado algunos." : "Pendiente: todavía no has apuntado nada."}</p>
      <div className="ig-acciones">
        <Link className="boton-claro" to="/instagram?pestana=resultados">
          Apuntar resultados
        </Link>
      </div>
    </section>
  );
}

function VistaPrevia({ video, imagenes, historias }: { video?: string; imagenes: string[]; historias: Historia[] }) {
  const [n, setN] = useState(0);
  if (video) return <Medio ruta={video} tipo="video" />;
  if (imagenes.length > 0) {
    const actual = Math.min(n, imagenes.length - 1);
    return (
      <div className="ig-carrusel">
        <Medio ruta={imagenes[actual] ?? ""} tipo="imagen" alt={`Diapositiva ${actual + 1} de ${imagenes.length}`} />
        <div className="ig-carrusel-barra">
          <button type="button" className="boton-claro" disabled={actual === 0} onClick={() => setN(actual - 1)} aria-label="Diapositiva anterior">
            ←
          </button>
          <span role="status">
            {actual + 1} de {imagenes.length}
          </span>
          <button type="button" className="boton-claro" disabled={actual === imagenes.length - 1} onClick={() => setN(actual + 1)} aria-label="Diapositiva siguiente">
            →
          </button>
        </div>
        <a className="enlace-boton" href={urlArchivo(imagenes[actual] ?? "")} target="_blank" rel="noreferrer">
          Abrir esta diapositiva grande
        </a>
      </div>
    );
  }
  if (historias.length > 0) {
    return (
      <ol className="ig-historias">
        {historias.map((h, i) => (
          <li key={h.archivo}>
            <p className="etiqueta">
              Historia {i + 1} · {h.archivo}
            </p>
            <Medio ruta={h.ruta} tipo="video" />
            {h.descripcion && <p className="secundario">{h.descripcion}</p>}
            {h.pegatina && <p className="ig-chip ig-sola">Con {h.pegatina.tipo}</p>}
          </li>
        ))}
      </ol>
    );
  }
  return <p className="secundario">{PENDIENTE}: todavía no hay archivos para ver.</p>;
}
