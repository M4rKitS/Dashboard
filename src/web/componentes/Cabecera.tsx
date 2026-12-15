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
  return (
    <header className="cabecera sobre-oscuro">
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
