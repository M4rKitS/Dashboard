import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { fechaMuyCorta } from "./fechas";
import type { PiezaMadrid, TareaDia } from "./tareas";
import { useInstagram } from "./InstagramProvider";

export const PENDIENTE = "Pendiente";

const FORMATOS: Record<string, string> = { reel: "Reel", carrusel: "Carrusel", historias: "Historias" };

export const nombreFormato = (f?: string | null) => (f ? (FORMATOS[f] ?? f) : PENDIENTE);

export function ChipFormato({ formato }: { formato?: string | null }) {
  return <span className={`ig-chip ig-formato ig-formato-${formato ?? "nada"}`}>{nombreFormato(formato)}</span>;
}

export function ChipIdioma({ idioma }: { idioma?: string | null }) {
  if (!idioma) return <span className="ig-chip ig-idioma">{PENDIENTE}</span>;
  return (
    <span className="ig-chip ig-idioma" title={idioma === "en" ? "Inglés" : "Español"}>
      {idioma.toUpperCase()}
    </span>
  );
}

export function ChipEstado({ estado }: { estado?: string | null }) {
  if (!estado) return <span className="ig-chip ig-estado">{PENDIENTE}</span>;
  return <span className={`ig-chip ig-estado ig-estado-${estado.replace(/\s+/g, "-")}`}>{estado}</span>;
}

/** Deja claro qué se publica solo y qué sube Marcos a mano. */
export function ChipPublicacion({ publicacion }: { publicacion?: string | null }) {
  if (publicacion === "programada") return <span className="ig-chip ig-sola">Sale sola</span>;
  if (publicacion === "manual") return <span className="ig-chip ig-mano">La subes tú</span>;
  return <span className="ig-chip ig-estado">{PENDIENTE}</span>;
}

export const textoPublicacion = (p?: string | null) =>
  p === "programada"
    ? "Se publica sola a su hora. Tú ya la has programado en Instagram."
    : p === "manual"
      ? "La subes tú a mano. Instagram no deja programarla."
      : PENDIENTE;

export function cuandoTexto(p: Pick<PiezaMadrid, "cuando">): string {
  const { fecha, hora } = p.cuando;
  if (!fecha) return "Sin día todavía";
  return `${fechaMuyCorta(fecha)}${hora ? ` · ${hora}` : ""}`;
}

/** Casilla grande, fácil de pulsar en el móvil. */
export function Casilla({ tarea, hoy }: { tarea: TareaDia; hoy?: string }) {
  const { marcas, marcarTarea } = useInstagram();
  const hecha = !!marcas.tareas[tarea.clave];
  const pasada = !hecha && hoy !== undefined && (tarea.fecha < hoy || false);
  return (
    <label className={`ig-casilla${hecha ? " hecha" : ""}${pasada ? " pasada" : ""}`}>
      <input type="checkbox" checked={hecha} onChange={(e) => marcarTarea(tarea.clave, e.target.checked)} />
      <span className="ig-casilla-texto">
        <span>{tarea.texto}</span>
        {(tarea.hora || tarea.opcional || pasada) && (
          <span className="ig-casilla-notas">
            {tarea.hora && <span>{tarea.hora}</span>}
            {tarea.opcional && <span>Solo si quieres</span>}
            {pasada && <span>De {fechaMuyCorta(tarea.fecha)}</span>}
          </span>
        )}
      </span>
    </label>
  );
}

/** Botón que copia un texto. Si el navegador no deja, usa un truco antiguo. */
export function BotonCopiar({ texto, etiqueta = "Copiar", clase = "boton-claro" }: { texto: string; etiqueta?: string; clase?: string }) {
  const [estado, setEstado] = useState<"" | "ok" | "mal">("");
  const temporizador = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(temporizador.current), []);

  async function copiar() {
    let bien = false;
    try {
      await navigator.clipboard.writeText(texto);
      bien = true;
    } catch {
      const area = document.createElement("textarea");
      area.value = texto;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        bien = document.execCommand("copy");
      } catch {
        bien = false;
      }
      area.remove();
    }
    setEstado(bien ? "ok" : "mal");
    window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => setEstado(""), 2500);
  }

  return (
    <button type="button" className={`${clase} ig-copiar`} onClick={() => void copiar()}>
      {estado === "ok" ? "Copiado ✓" : estado === "mal" ? "No he podido copiar" : etiqueta}
      <span className="solo-lector" role="status">
        {estado === "ok" ? "Copiado" : ""}
      </span>
    </button>
  );
}

export const urlArchivo = (ruta: string) => `/api/instagram/archivo?ruta=${encodeURIComponent(ruta)}`;

/** Vídeo o imagen de la carpeta. Si el archivo no se puede abrir, lo dice en vez de dejar un hueco roto. */
export function Medio({ ruta, tipo, alt }: { ruta: string; tipo: "video" | "imagen"; alt?: string }): ReactNode {
  const [mal, setMal] = useState(false);
  if (mal) return <p className="ig-medio-mal">No puedo abrir este archivo aquí. Búscalo en la carpeta.</p>;
  return tipo === "video" ? (
    <video className="ig-video" controls playsInline preload="metadata" src={urlArchivo(ruta)} onError={() => setMal(true)} />
  ) : (
    <img className="ig-imagen" loading="lazy" src={urlArchivo(ruta)} alt={alt ?? ""} onError={() => setMal(true)} />
  );
}

/** Tarjeta pequeña de una pieza, con enlace a su ficha. */
export function TarjetaPieza({ pieza, mostrarDia = false }: { pieza: PiezaMadrid; mostrarDia?: boolean }) {
  return (
    <Link to={`/instagram/${encodeURIComponent(pieza.id)}`} className="ig-pieza">
      <span className="ig-pieza-fila">
        <ChipFormato formato={pieza.formato} />
        <ChipIdioma idioma={pieza.idioma} />
        <ChipEstado estado={pieza.estado} />
      </span>
      <span className="ig-pieza-titulo">{pieza.titulo ?? PENDIENTE}</span>
      <span className="ig-pieza-fila ig-pieza-pie">
        <span>{mostrarDia ? cuandoTexto(pieza) : (pieza.cuando.hora ?? PENDIENTE)}</span>
        <ChipPublicacion publicacion={pieza.publicacion} />
      </span>
    </Link>
  );
}
