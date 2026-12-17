import { useDatos } from "../datos/DatosProvider";
import type { Evento, Proyecto, Recordatorio, Sistema, Tarea, Tarjeta } from "../datos/tipos";
import {
  nombreMotivo, opcionesCanal, opcionesCategoria, opcionesEtapa, opcionesEvento, opcionesMotivo, opcionesProyecto, opcionesRepeticion, opcionesTipoProyecto, sugerenciasSector,
} from "../lib/opciones";
import { Comentarios } from "./Comentarios";
import { Formulario, type CampoForm, type Pestana } from "./Formulario";

// Un formulario por cosa que se puede añadir, editar o borrar. Todos reciben `onCerrar`.
interface Cierre {
  onCerrar: () => void;
}

const sinTexto = (v: string | null | undefined) => v ?? "";

// ---------------- Tarjeta del seguimiento (y su proyecto) ----------------
export function DialogoTarjeta({ tarjeta, etapa, onCerrar }: Cierre & { tarjeta?: Tarjeta; etapa?: string }) {
  const { datos, guardar } = useDatos();
  const proyecto = datos.proyectos.find((p) => p.id === tarjeta?.proyectoId);

  const campos: CampoForm[] = [
    { id: "nombre", etiqueta: "Nombre", requerido: true, pestana: "ficha" },
    { id: "lugar", etiqueta: "Lugar", pestana: "ficha" },
    { id: "etapa", etiqueta: "Etapa", tipo: "botones", opciones: opcionesEtapa, pestana: "ficha", ayuda: "«Cliente» es cuando ya ha confirmado que hagas el proyecto para publicar." },
    { id: "categoria", etiqueta: "Tipo de contacto", tipo: "botones", opciones: opcionesCategoria, pestana: "ficha" },
    { id: "proyecto.sector", etiqueta: "Tipo de negocio", sugerencias: sugerenciasSector(datos), pestana: "ficha", ayuda: "Hostelería, clínica, taller… escribe el que sea." },
    { id: "canal", etiqueta: "¿Por dónde llegó?", tipo: "select", opciones: opcionesCanal, pestana: "ficha", ayuda: "Sirve para ver qué canal te trae más clientes." },
    { id: "motivoRechazo", etiqueta: "Motivo de rechazo", tipo: "select", opciones: opcionesMotivo, pestana: "ficha", ayuda: "Si dijo que no, apunta por qué: la tarjeta queda marcada como rechazada." },
    { id: "enPausa", etiqueta: "Poner en pausa", tipo: "casilla", pestana: "ficha" },
    { id: "nota", etiqueta: "Nota", tipo: "area", pestana: "ficha" },
    { id: "siguiente", etiqueta: "Siguiente paso", pestana: "paso" },
    { id: "fechaSiguiente", etiqueta: "Fecha del paso", tipo: "fecha", pestana: "paso", ayuda: "Con fecha, el paso aparece solo en el calendario." },
    { id: "proyecto.estado", etiqueta: "Estado del proyecto", pestana: "proyecto" },
    { id: "proyecto.demo", etiqueta: "Demo", pestana: "proyecto" },
    { id: "proyecto.stack", etiqueta: "Stack", pestana: "proyecto" },
    { id: "proyecto.repo", etiqueta: "Repositorio", pestana: "proyecto", ayuda: "Por ejemplo M4rKitS/nombre-del-repo." },
    { id: "proyecto.carpeta", etiqueta: "Carpeta", pestana: "proyecto", ancho: "completo", ayuda: "Ruta completa, o relativa a la carpeta base." },
  ];

  const pestanas: Pestana[] = [
    { id: "ficha", nombre: "Ficha" },
    { id: "paso", nombre: "Siguiente paso" },
    { id: "proyecto", nombre: "Proyecto" },
    ...(tarjeta && proyecto
      ? [
          { id: "comentarios", nombre: "Comentarios", contenido: <Comentarios proyectoId={proyecto.id} /> },
        ]
      : []),
  ];

  const esCliente = proyecto?.tipo === "cliente";

  return (
    <Formulario
      titulo={tarjeta ? tarjeta.nombre : "Nueva tarjeta"}
      resumen={
        tarjeta && (
          <div className="resumen-etiquetas">
            <span className={esCliente ? "etiqueta-cliente" : "etiqueta-prospecto"}>{esCliente ? "Cliente" : "Prospecto"}</span>
            <span className="etiqueta-etapa">Etapa: {tarjeta.etapa}</span>
            {tarjeta.enPausa && <span className="etiqueta-pausa">En pausa</span>}
            {tarjeta.motivoRechazo && <span className="etiqueta-rechazo">Rechazado · {nombreMotivo[tarjeta.motivoRechazo]}</span>}
          </div>
        )
      }
      campos={campos}
      pestanas={pestanas}
      inicial={{
        nombre: tarjeta?.nombre ?? "",
        lugar: sinTexto(tarjeta?.lugar),
        "proyecto.sector": sinTexto(proyecto?.sector),
        categoria: tarjeta?.categoria ?? "fria",
        etapa: tarjeta?.etapa ?? etapa ?? "Prospecto",
        nota: sinTexto(tarjeta?.nota),
        siguiente: sinTexto(tarjeta?.siguiente),
        fechaSiguiente: sinTexto(tarjeta?.fechaSiguiente),
        canal: tarjeta?.canal ?? "",
        motivoRechazo: tarjeta?.motivoRechazo ?? "",
        enPausa: tarjeta?.enPausa ?? false,
        "proyecto.estado": sinTexto(proyecto?.estado),
        "proyecto.demo": sinTexto(proyecto?.demo),
        "proyecto.stack": sinTexto(proyecto?.stack),
        "proyecto.repo": sinTexto(proyecto?.repo),
        "proyecto.carpeta": sinTexto(proyecto?.carpeta),
      }}
      onGuardar={(cuerpo) => guardar(tarjeta ? "PATCH" : "POST", tarjeta ? `/api/tarjetas/${tarjeta.id}` : "/api/tarjetas", cuerpo)}
      onBorrar={tarjeta ? () => guardar("DELETE", `/api/tarjetas/${tarjeta.id}`) : undefined}
      avisoBorrado={tarjeta && proyecto?.tipo === "propio" ? "Se quitará la tarjeta del seguimiento; el proyecto se conserva." : `Se borrará ${tarjeta?.nombre} con su proyecto y sus comentarios.`}
      onCerrar={onCerrar}
    />
  );
}

// ---------------- Proyecto (cliente, prospecto o propio) ----------------
export function DialogoProyecto({ proyecto, tipoInicial, onCerrar }: Cierre & { proyecto?: Proyecto; tipoInicial?: string }) {
  const { datos, guardar, crear } = useDatos();
  const tieneTarjeta = proyecto ? datos.tarjetas.some((t) => t.proyectoId === proyecto.id) : false;

  const campos: CampoForm[] = [
    { id: "nombre", etiqueta: "Nombre", requerido: true },
    { id: "tipo", etiqueta: "Tipo", tipo: "botones", opciones: opcionesTipoProyecto },
    { id: "estado", etiqueta: "Estado" },
    { id: "lugar", etiqueta: "Lugar" },
    { id: "sector", etiqueta: "Tipo de negocio", sugerencias: sugerenciasSector(datos) },
    { id: "demo", etiqueta: "Demo" },
    { id: "stack", etiqueta: "Stack" },
    { id: "repo", etiqueta: "Repositorio", ayuda: "Por ejemplo M4rKitS/nombre-del-repo." },
    { id: "carpeta", etiqueta: "Carpeta", ayuda: "Ruta completa, o relativa a la carpeta base." },
    { id: "ultimaActividad", etiqueta: "Última actividad", tipo: "fecha" },
    ...(tieneTarjeta ? [] : [{ id: "alSeguimiento", etiqueta: "Mostrar también en Seguimiento", tipo: "casilla" as const }]),
  ];

  const guardarProyecto = async (cuerpo: Record<string, unknown>) => {
    const { alSeguimiento, ...datosProyecto } = cuerpo;
    let id = proyecto?.id ?? null;
    if (proyecto) {
      if (!(await guardar("PATCH", `/api/proyectos/${proyecto.id}`, datosProyecto))) return false;
    } else {
      id = await crear("/api/proyectos", datosProyecto);
      if (!id) return false;
    }
    // Un cliente o prospecto puede aparecer también como tarjeta del seguimiento.
    if (alSeguimiento === true && datosProyecto.tipo !== "propio") {
      return guardar("POST", "/api/tarjetas", {
        proyectoId: id,
        nombre: datosProyecto.nombre,
        lugar: datosProyecto.lugar,
        etapa: datosProyecto.tipo === "cliente" ? "Cliente" : "Prospecto",
      });
    }
    return true;
  };

  return (
    <Formulario
      titulo={proyecto ? `Editar ${proyecto.nombre}` : "Nuevo proyecto"}
      campos={campos}
      inicial={{
        nombre: proyecto?.nombre ?? "",
        tipo: proyecto?.tipo ?? tipoInicial ?? "propio",
        estado: sinTexto(proyecto?.estado),
        lugar: sinTexto(proyecto?.lugar),
        sector: sinTexto(proyecto?.sector),
        demo: sinTexto(proyecto?.demo),
        stack: sinTexto(proyecto?.stack),
        repo: sinTexto(proyecto?.repo),
        carpeta: sinTexto(proyecto?.carpeta),
        ultimaActividad: sinTexto(proyecto?.ultimaActividad),
        alSeguimiento: false,
      }}
      onGuardar={guardarProyecto}
      onBorrar={proyecto ? () => guardar("DELETE", `/api/proyectos/${proyecto.id}`) : undefined}
      avisoBorrado={`Se borrará ${proyecto?.nombre} con su tarjeta de seguimiento y sus comentarios. Los eventos y avisos se conservan.`}
      onCerrar={onCerrar}
    >
      {proyecto && <Comentarios proyectoId={proyecto.id} />}
    </Formulario>
  );
}

// ---------------- Evento del calendario ----------------
export function DialogoEvento({ evento, fecha, onCerrar }: Cierre & { evento?: Evento; fecha?: string }) {
  const { datos, guardar } = useDatos();
  const campos: CampoForm[] = [
    { id: "titulo", etiqueta: "Título", requerido: true },
    { id: "fecha", etiqueta: "Fecha", tipo: "fecha", requerido: true },
    { id: "hora", etiqueta: "Hora de inicio", tipo: "hora", ayuda: `Hora de ${datos.ajustes.zonaHoraria}. Déjala vacía si dura todo el día.` },
    { id: "horaFin", etiqueta: "Hora de fin", tipo: "hora" },
    { id: "tipo", etiqueta: "Tipo", tipo: "botones", opciones: opcionesEvento },
    { id: "proyectoId", etiqueta: "Proyecto", tipo: "select", opciones: opcionesProyecto(datos) },
    { id: "nota", etiqueta: "Nota", tipo: "area" },
  ];
  return (
    <Formulario
      titulo={evento ? "Editar evento" : "Nuevo evento"}
      campos={campos}
      inicial={{
        titulo: evento?.titulo ?? "",
        fecha: evento?.fecha ?? fecha ?? "",
        hora: sinTexto(evento?.hora),
        horaFin: sinTexto(evento?.horaFin),
        tipo: evento?.tipo ?? "otro",
        proyectoId: sinTexto(evento?.proyectoId),
        nota: sinTexto(evento?.nota),
      }}
      onGuardar={(cuerpo) => guardar(evento ? "PATCH" : "POST", evento ? `/api/eventos/${evento.id}` : "/api/eventos", cuerpo)}
      onBorrar={evento ? () => guardar("DELETE", `/api/eventos/${evento.id}`) : undefined}
      avisoBorrado="Se borrará el evento del calendario."
      onCerrar={onCerrar}
    />
  );
}

// ---------------- Recordatorio ----------------
export function DialogoRecordatorio({ recordatorio, onCerrar }: Cierre & { recordatorio?: Recordatorio }) {
  const { datos, guardar } = useDatos();
  const campos: CampoForm[] = [
    { id: "titulo", etiqueta: "Qué hay que recordar", requerido: true },
    { id: "fecha", etiqueta: "Fecha", tipo: "fecha", requerido: true },
    { id: "hora", etiqueta: "Hora", tipo: "hora", ayuda: `Hora de ${datos.ajustes.zonaHoraria}.` },
    { id: "repeticion", etiqueta: "Repetición", tipo: "botones", opciones: opcionesRepeticion },
    { id: "proyectoId", etiqueta: "Proyecto", tipo: "select", opciones: opcionesProyecto(datos) },
    { id: "nota", etiqueta: "Nota", tipo: "area" },
    ...(recordatorio ? [{ id: "hecho", etiqueta: "Hecho", tipo: "casilla" as const }] : []),
  ];
  return (
    <Formulario
      titulo={recordatorio ? "Editar recordatorio" : "Nuevo recordatorio"}
      campos={campos}
      inicial={{
        titulo: recordatorio?.titulo ?? "",
        fecha: recordatorio?.fecha ?? "",
        hora: sinTexto(recordatorio?.hora),
        repeticion: recordatorio?.repeticion ?? "ninguna",
        proyectoId: sinTexto(recordatorio?.proyectoId),
        nota: sinTexto(recordatorio?.nota),
        hecho: recordatorio?.hecho ?? false,
      }}
      onGuardar={(cuerpo) => guardar(recordatorio ? "PATCH" : "POST", recordatorio ? `/api/recordatorios/${recordatorio.id}` : "/api/recordatorios", cuerpo)}
      onBorrar={recordatorio ? () => guardar("DELETE", `/api/recordatorios/${recordatorio.id}`) : undefined}
      avisoBorrado="Se borrará el recordatorio."
      onCerrar={onCerrar}
    />
  );
}

// ---------------- Tarea de la semana ----------------
export function DialogoTarea({ tarea, onCerrar }: Cierre & { tarea?: Tarea }) {
  const { guardar } = useDatos();
  const campos: CampoForm[] = [
    { id: "titulo", etiqueta: "Tarea", requerido: true },
    { id: "contexto", etiqueta: "Detalle o contexto", tipo: "area" },
  ];
  return (
    <Formulario
      titulo={tarea ? "Editar tarea" : "Nueva tarea"}
      campos={campos}
      inicial={{ titulo: tarea?.titulo ?? "", contexto: sinTexto(tarea?.contexto) }}
      onGuardar={(cuerpo) => guardar(tarea ? "PATCH" : "POST", tarea ? `/api/tareas/${tarea.id}` : "/api/tareas", cuerpo)}
      onBorrar={tarea ? () => guardar("DELETE", `/api/tareas/${tarea.id}`) : undefined}
      avisoBorrado="Se borrará la tarea."
      onCerrar={onCerrar}
    />
  );
}

// ---------------- Bloque de Sistemas ----------------
export function DialogoSistema({ sistema, onCerrar }: Cierre & { sistema?: Sistema }) {
  const { guardar } = useDatos();
  const campos: CampoForm[] = [
    { id: "titulo", etiqueta: "Título", requerido: true },
    { id: "contenido", etiqueta: "Contenido", tipo: "area", ayuda: "Dominios, hosting, qué se copia y dónde, cuentas (sin contraseñas)…" },
  ];
  return (
    <Formulario
      titulo={sistema ? `Editar ${sistema.titulo}` : "Nuevo bloque de Sistemas"}
      campos={campos}
      inicial={{ titulo: sistema?.titulo ?? "", contenido: sinTexto(sistema?.contenido) }}
      onGuardar={(cuerpo) => guardar(sistema ? "PATCH" : "POST", sistema ? `/api/sistemas/${sistema.id}` : "/api/sistemas", cuerpo)}
      onBorrar={sistema ? () => guardar("DELETE", `/api/sistemas/${sistema.id}`) : undefined}
      avisoBorrado="Se borrará este bloque."
      onCerrar={onCerrar}
    />
  );
}

// ---------------- Cifras sueltas: embudo y tarifas ----------------
export function DialogoEmbudo({ onCerrar }: Cierre) {
  const { datos, guardar } = useDatos();
  const e = datos.embudo;
  const campos: CampoForm[] = [
    { id: "listadas", etiqueta: "Empresas listadas", tipo: "numero", requerido: true },
    { id: "sinWeb", etiqueta: "Sin web o con web muy pobre", tipo: "numero", requerido: true },
    { id: "demosCiclo", etiqueta: "Demos por ciclo", tipo: "numero", requerido: true },
    { id: "demosHechas", etiqueta: "Demos terminadas", tipo: "numero", requerido: true },
    { id: "horasPorDemo", etiqueta: "Horas por demo", tipo: "numero", requerido: true },
  ];
  const texto = (n: number | undefined) => (n === undefined ? "" : String(n));
  return (
    <Formulario
      titulo="Editar el embudo de instaladores"
      campos={campos}
      inicial={{
        listadas: texto(e?.listadas), sinWeb: texto(e?.sinWeb), demosCiclo: texto(e?.demosCiclo),
        demosHechas: texto(e?.demosHechas), horasPorDemo: texto(e?.horasPorDemo),
      }}
      onGuardar={(cuerpo) => guardar("PUT", "/api/ajustes/embudo", cuerpo)}
      onCerrar={onCerrar}
    />
  );
}

export function DialogoTarifas({ onCerrar }: Cierre) {
  const { datos, guardar } = useDatos();
  const t = datos.tarifas;
  const campos: CampoForm[] = [
    { id: "landing", etiqueta: "Landing sencilla, desde (€)", tipo: "numero", requerido: true },
    { id: "mantenimientoMes", etiqueta: "Mantenimiento mensual, desde (€/mes)", tipo: "numero", requerido: true },
    { id: "pago", etiqueta: "Forma de pago" },
  ];
  return (
    <Formulario
      titulo="Editar las tarifas de referencia"
      campos={campos}
      inicial={{ landing: String(t?.landing ?? ""), mantenimientoMes: String(t?.mantenimientoMes ?? ""), pago: sinTexto(t?.pago) }}
      onGuardar={(cuerpo) => guardar("PUT", "/api/ajustes/tarifas", cuerpo)}
      onCerrar={onCerrar}
    />
  );
}
