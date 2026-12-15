import { Link } from "react-router";
import { fechaLarga, mayuscula, sumarDias } from "./fechas";
import { useInstagram } from "./InstagramProvider";
import { BotonCopiar, Casilla, ChipEstado, ChipFormato, ChipIdioma, ChipPublicacion, PENDIENTE, textoPublicacion } from "./piezas";
import type { PiezaMadrid, TareaDia } from "./tareas";

function rutaCompleta(carpeta: string, relativa: string) {
  return carpeta ? `${carpeta}/${relativa}` : relativa;
}

/** Agrupa las tareas de un día por pieza; las que no son de una pieza van en «Otras cosas». */
function agrupar(tareas: TareaDia[], piezas: PiezaMadrid[]) {
  const porPieza = new Map<string, TareaDia[]>();
  const otras: TareaDia[] = [];
  for (const t of tareas) {
    if (t.piezaId) porPieza.set(t.piezaId, [...(porPieza.get(t.piezaId) ?? []), t]);
    else otras.push(t);
  }
  const grupos = [...porPieza.entries()]
    .map(([id, ts]) => ({ pieza: piezas.find((p) => p.id === id), tareas: ts }))
    .filter((g): g is { pieza: PiezaMadrid; tareas: TareaDia[] } => !!g.pieza)
    .sort((a, b) => (a.pieza.cuando.hora ?? "99").localeCompare(b.pieza.cuando.hora ?? "99"));
  return { grupos, otras };
}

function BloquePieza({ pieza, tareas, hoy }: { pieza: PiezaMadrid; tareas: TareaDia[]; hoy: string }) {
  const { carpeta } = useInstagram();
  return (
    <section className="tarjeta ig-bloque" aria-label={pieza.titulo ?? "Publicación"}>
      <div className="ig-bloque-cabeza">
        <span className="ig-pieza-fila">
          <ChipFormato formato={pieza.formato} />
          <ChipIdioma idioma={pieza.idioma} />
          <ChipEstado estado={pieza.estado} />
          <ChipPublicacion publicacion={pieza.publicacion} />
        </span>
        <h3>
          <Link to={`/instagram/${encodeURIComponent(pieza.id)}`}>{pieza.titulo ?? PENDIENTE}</Link>
        </h3>
        <p className="ig-hora">
          <strong>{pieza.cuando.hora ?? PENDIENTE}</strong> · hora de España
        </p>
        <p className="secundario">{textoPublicacion(pieza.publicacion)}</p>
      </div>
      <ul className="ig-tareas">
        {tareas.map((t) => (
          <li key={t.clave}>
            <Casilla tarea={t} hoy={hoy} />
          </li>
        ))}
      </ul>
      {pieza.carpeta && (
        <div className="ig-carpeta">
          <span className="etiqueta">Carpeta</span>
          <code>{rutaCompleta(carpeta, pieza.carpeta)}</code>
          <div className="ig-acciones">
            <BotonCopiar texto={rutaCompleta(carpeta, pieza.carpeta)} etiqueta="Copiar ruta" />
            <Link className="boton-claro" to={`/instagram/${encodeURIComponent(pieza.id)}`}>
              Abrir la ficha
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}

function BloqueOtras({ tareas, hoy }: { tareas: TareaDia[]; hoy: string }) {
  if (tareas.length === 0) return null;
  return (
    <section className="tarjeta ig-bloque" aria-label="Otras cosas">
      <div className="ig-bloque-cabeza">
        <h3>Otras cosas</h3>
        <p className="secundario">No son una publicación, pero también tocan.</p>
      </div>
      <ul className="ig-tareas">
        {tareas.map((t) => (
          <li key={t.clave}>
            <Casilla tarea={t} hoy={hoy} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Hoy() {
  const { tareas, piezas, hoy, marcas, datos } = useInstagram();

  const deHoy = tareas.filter((t) => t.fecha === hoy);
  const hechas = deHoy.filter((t) => marcas.tareas[t.clave]).length;
  const { grupos, otras } = agrupar(deHoy, piezas);

  // Lo siguiente: el primer día futuro con algo que hacer, sin contar las tareas que se repiten.
  const futuras = tareas.filter((t) => t.fecha > hoy && !t.repetida);
  const proximoDia = futuras[0]?.fecha ?? null;
  const proximas = proximoDia ? agrupar(tareas.filter((t) => t.fecha === proximoDia && !t.repetida), piezas) : null;

  // Lo que se quedó atrás en los últimos 7 días.
  const atrasadas = tareas.filter(
    (t) => t.fecha < hoy && t.fecha >= sumarDias(hoy, -7) && !t.opcional && !t.repetida && !marcas.tareas[t.clave],
  );

  // Decisiones que vencen pronto y siguen sin resolver.
  const urgentes = (datos.decisiones ?? []).filter(
    (d) => d.para && d.para <= sumarDias(hoy, 2) && !marcas.decisiones[d.id]?.resuelta,
  );

  return (
    <div className="ig-hoy">
      <section className="ig-dia" aria-labelledby="ig-dia-titulo">
        <p className="etiqueta">Hoy</p>
        <h2 id="ig-dia-titulo">{mayuscula(fechaLarga(hoy))}</h2>
        {deHoy.length > 0 ? (
          <>
            <p className="ig-progreso-texto">
              {hechas} de {deHoy.length} hechas
            </p>
            <div className="progreso" role="progressbar" aria-label="Tareas de hoy hechas" aria-valuemin={0} aria-valuemax={deHoy.length} aria-valuenow={hechas}>
              <span style={{ width: `${(hechas / deHoy.length) * 100}%` }} />
            </div>
          </>
        ) : (
          <p className="ig-nada">Hoy no toca nada. Descansa o mira lo siguiente.</p>
        )}
      </section>

      {urgentes.length > 0 && (
        <aside className="tarjeta ig-urgente" aria-label="Decisiones pendientes">
          <p>
            <strong>Tienes que decidir algo:</strong> {urgentes.map((d) => d.pregunta).join(" · ")}
          </p>
          <Link className="boton" to="/instagram?pestana=decisiones">
            Decidir ahora
          </Link>
        </aside>
      )}

      {grupos.map((g) => (
        <BloquePieza key={g.pieza.id} pieza={g.pieza} tareas={g.tareas} hoy={hoy} />
      ))}
      <BloqueOtras tareas={otras} hoy={hoy} />

      {atrasadas.length > 0 && (
        <section className="tarjeta ig-bloque" aria-label="Se quedó atrás">
          <div className="ig-bloque-cabeza">
            <h3>Se quedó atrás</h3>
            <p className="secundario">Cosas de los últimos días que no has marcado.</p>
          </div>
          <ul className="ig-tareas">
            {atrasadas.map((t) => (
              <li key={t.clave}>
                <Casilla tarea={t} hoy={hoy} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {proximas && proximoDia && (
        <section className="ig-siguiente" aria-labelledby="ig-sig-titulo">
          <p className="etiqueta" id="ig-sig-titulo">
            Lo siguiente · {mayuscula(fechaLarga(proximoDia))}
          </p>
          {deHoy.length === 0 ? (
            <>
              {proximas.grupos.map((g) => (
                <BloquePieza key={g.pieza.id} pieza={g.pieza} tareas={g.tareas} hoy={hoy} />
              ))}
              <BloqueOtras tareas={proximas.otras} hoy={hoy} />
            </>
          ) : (
            <ul className="ig-siguiente-lista">
              {proximas.grupos.map((g) => (
                <li key={g.pieza.id}>
                  <Link to={`/instagram/${encodeURIComponent(g.pieza.id)}`}>
                    {g.pieza.cuando.hora ? `${g.pieza.cuando.hora} · ` : ""}
                    {g.pieza.titulo ?? PENDIENTE}
                  </Link>
                </li>
              ))}
              {proximas.otras.map((t) => (
                <li key={t.clave}>{t.texto}</li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
