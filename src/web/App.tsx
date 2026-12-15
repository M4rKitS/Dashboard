import type { ReactElement } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { Shell, secciones } from "./componentes/Shell";
import { Cabecera } from "./componentes/Cabecera";
import { Resumen } from "./vistas/Resumen";
import { Seguimiento } from "./vistas/Seguimiento";
import { Prospeccion } from "./vistas/Prospeccion";
import { FichaProspecto } from "./vistas/FichaProspecto";
import { Proyectos } from "./vistas/Proyectos";

// Vista provisional: solo la cabecera. Cada vista real la sustituye en su propio paso.
function Provisional({ nombre }: { nombre: string }) {
  return <Cabecera etiqueta={nombre} subtitulo="Esta vista se monta en el siguiente paso." />;
}

// Una entrada por vista. Las que no estén aquí usan la provisional.
const vistas: Record<string, ReactElement> = {
  "/": <Resumen />,
  "/seguimiento": <Seguimiento />,
  "/prospeccion": <Prospeccion />,
  "/proyectos": <Proyectos />,
};

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          {secciones.map((s) => (
            <Route key={s.ruta} path={s.ruta} element={vistas[s.ruta] ?? <Provisional nombre={s.nombre} />} />
          ))}
          {/* Ficha de cada proyecto de prospección */}
          <Route path="/prospeccion/:id" element={<FichaProspecto />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
