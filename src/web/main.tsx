import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Punto de entrada de la web. Las vistas se montan aquí en los siguientes pasos.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <p>Panel M4rKitS.dev</p>
  </StrictMode>,
);
