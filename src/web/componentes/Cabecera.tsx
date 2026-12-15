interface Props {
  /** Etiqueta pequeña sobre el título: el mes en el resumen, el nombre de la vista en el resto. */
  etiqueta: string;
  subtitulo: string;
}

// Cabecera común de todas las vistas. La palabra clave en Fraunces cursiva es solo una.
export function Cabecera({ etiqueta, subtitulo }: Props) {
  return (
    <header className="cabecera sobre-oscuro">
      <p className="etiqueta">{etiqueta}</p>
      <h1>
        Todo tu trabajo, de un <em>vistazo</em>
      </h1>
      <p className="cabecera-subtitulo">{subtitulo}</p>
    </header>
  );
}
