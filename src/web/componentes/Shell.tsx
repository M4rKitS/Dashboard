import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router";
import { useDatos } from "../datos/DatosProvider";
import { fechaCorta } from "../lib/fechas";

// Para añadir una vista nueva: crear su archivo en /vistas, su ruta en App.tsx
// y una línea en esta lista.
export const secciones = [
  { ruta: "/", nombre: "Resumen" },
  { ruta: "/seguimiento", nombre: "Seguimiento" },
  { ruta: "/prospeccion", nombre: "Prospección" },
  { ruta: "/proyectos", nombre: "Proyectos" },
  { ruta: "/calendario", nombre: "Calendario" },
  { ruta: "/instagram", nombre: "Instagram" },
  { ruta: "/recordatorios", nombre: "Recordatorios" },
] as const;

export function Shell() {
  const [abierto, setAbierto] = useState(false);
  const { pathname } = useLocation();

  // En el móvil el menú se cierra al cambiar de vista y el título de la pestaña la nombra.
  useEffect(() => {
    setAbierto(false);
    const seccion = secciones.find((s) => (s.ruta === "/" ? pathname === "/" : pathname.startsWith(s.ruta)));
    document.title = `${seccion?.nombre ?? "Panel"} · Panel M4rKitS.dev`;
  }, [pathname]);

  const { datos } = useDatos();
  const actualizado = fechaCorta(datos.actualizado);

  return (
    <div className="app">
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>
      <aside className={`menu sobre-oscuro${abierto ? " abierto" : ""}`}>
        <div className="menu-cabecera">
          <NavLink to="/" aria-label="M4rKitS.dev, ir al resumen" className="menu-logo">
            <img
              src="/assets/logo-m4rkits-fondo-oscuro.png"
              width={792}
              height={166}
              alt="M4rKitS.dev, Full Stack Developer"
            />
          </NavLink>
          <button
            type="button"
            className="menu-boton"
            aria-expanded={abierto}
            aria-controls="menu-principal"
            onClick={() => setAbierto((a) => !a)}
          >
            Menú
          </button>
        </div>
        <nav id="menu-principal" aria-label="Principal" className="menu-nav">
          {secciones.map((s) => (
            <NavLink key={s.ruta} to={s.ruta} end={s.ruta === "/"}>
              {s.nombre}
            </NavLink>
          ))}
        </nav>
        <p className="menu-pie">
          {actualizado ? `Actualizado el ${actualizado}. ` : ""}Los estados salen de lo que me has contado y se
          pueden ajustar.
        </p>
      </aside>
      <main id="contenido" className="contenido" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
