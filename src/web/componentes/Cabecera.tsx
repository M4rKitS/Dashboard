import { useEffect, useRef } from "react";

interface Props {
  /** Etiqueta pequeña sobre el título: el mes en el resumen, el nombre de la vista en el resto. */
  etiqueta: string;
  /** Título de la vista. La palabra entre asteriscos va en Fraunces cursiva: solo una por título. */
  titulo: string;
  subtitulo: string;
}

// Cabecera común de todas las vistas, con un título propio para cada una.
export function Cabecera({ etiqueta, titulo, subtitulo }: Props) {
  const [antes = "", destacada = "", despues = ""] = titulo.split("*");
  const cabecera = useRef<HTMLElement>(null);

  // El destello de la palabra clave se repite cada vez que la cabecera entra en pantalla.
  useEffect(() => {
    const palabra = cabecera.current?.querySelector("em");
    if (!palabra || !("IntersectionObserver" in window)) return;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        palabra.classList.remove("destello");
        if (entrada?.isIntersecting) {
          void palabra.offsetWidth;
          palabra.classList.add("destello");
        }
      },
      { threshold: 0.6 },
    );
    observador.observe(palabra);
    return () => observador.disconnect();
  }, [titulo]);

  return (
    <header ref={cabecera} className="cabecera sobre-oscuro">
      <p className="etiqueta">{etiqueta}</p>
      <h1>
        {antes}
        {destacada && <em>{destacada}</em>}
        {despues}
      </h1>
      <p className="cabecera-subtitulo">{subtitulo}</p>
    </header>
  );
}
