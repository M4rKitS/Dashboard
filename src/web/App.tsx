import { BrowserRouter, Route, Routes } from "react-router";
import { Shell, secciones } from "./componentes/Shell";
import { Cabecera } from "./componentes/Cabecera";

// Vista provisional: solo la cabecera. Cada vista real la sustituye en su propio paso.
function Provisional({ nombre }: { nombre: string }) {
  return <Cabecera etiqueta={nombre} subtitulo="Esta vista se monta en el siguiente paso." />;
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          {secciones.map((s) => (
            <Route key={s.ruta} path={s.ruta} element={<Provisional nombre={s.nombre} />} />
          ))}
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
