import type { ReactElement } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { Shell, secciones } from "./componentes/Shell";
import { DatosProvider } from "./datos/DatosProvider";
import { Resumen } from "./vistas/Resumen";
import { Seguimiento } from "./vistas/Seguimiento";
import { Prospeccion } from "./vistas/Prospeccion";
import { FichaProspecto } from "./vistas/FichaProspecto";
import { Proyectos } from "./vistas/Proyectos";
import { Calendario } from "./vistas/Calendario";
import { Recordatorios } from "./vistas/Recordatorios";
import { Instagram } from "./vistas/Instagram";
import { InstagramPieza } from "./vistas/InstagramPieza";
import { InstagramProvider } from "./instagram/InstagramProvider";

// Una entrada por vista del menú (ver `secciones` en Shell.tsx).
const vistas: Record<string, ReactElement> = {
  "/": <Resumen />,
  "/seguimiento": <Seguimiento />,
  "/prospeccion": <Prospeccion />,
  "/proyectos": <Proyectos />,
  "/calendario": <Calendario />,
  "/recordatorios": <Recordatorios />,
  // Instagram tiene sus propias rutas más abajo (lista y ficha de cada publicación).
  "/instagram": <></>,
};

export function App() {
  return (
    <DatosProvider>
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          {secciones
            .filter((s) => s.ruta !== "/instagram")
            .map((s) => (
              <Route key={s.ruta} path={s.ruta} element={vistas[s.ruta]} />
            ))}
          {/* Ficha de cada proyecto de prospección */}
          <Route path="/prospeccion/:id" element={<FichaProspecto />} />
          {/* Apartado Instagram: lee dashboard/instagram.json y guarda tus marcas aparte */}
          <Route path="/instagram" element={<InstagramProvider />}>
            <Route index element={<Instagram />} />
            <Route path=":id" element={<InstagramPieza />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
    </DatosProvider>
  );
}
