import { Cabecera } from "../componentes/Cabecera";
import "./Recordatorios.css";

// Fase 1: solo el esqueleto de la vista. Crear, aplazar y marcar como hecho llegan en la Fase 5.
export function Recordatorios() {
  return (
    <>
      <Cabecera
        etiqueta="Recordatorios"
        subtitulo="Avisos en el móvil y por correo, con repetición y aplazamiento."
      />

      <div className="recordatorios-cuerpo">
        <section className="tarjeta" aria-labelledby="pendientes-titulo">
          <h2 id="pendientes-titulo" className="etiqueta">
            Pendientes
          </h2>
          <p className="recordatorios-vacio">
            Aún no hay recordatorios. Se crearán desde cualquier tarjeta, evento o tarea, con fecha, hora y
            repetición diaria, semanal o mensual.
          </p>
        </section>

        <section className="tarjeta oscura" aria-labelledby="aviso-titulo">
          <h2 id="aviso-titulo" className="etiqueta clara">
            Así llegará el aviso
          </h2>
          <div className="aviso">
            <p className="aviso-titulo">M4rKitS.dev</p>
            <p>Tienes un recordatorio pendiente.</p>
            <p className="aviso-enlace">Abrir el panel</p>
          </div>
          <p>Sin nombres de clientes ni datos: solo un título genérico y un enlace.</p>
        </section>
      </div>
    </>
  );
}
