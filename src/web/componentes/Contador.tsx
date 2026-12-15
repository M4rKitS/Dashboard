import { useEffect, useState } from "react";

const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Número que sube desde 0 hasta su valor al aparecer (sin animación si el sistema pide menos movimiento). */
export function Contador({ n }: { n: number }) {
  const [valor, setValor] = useState(sinMovimiento() ? n : 0);

  useEffect(() => {
    if (sinMovimiento()) {
      setValor(n);
      return;
    }
    const inicio = performance.now();
    const duracion = 900;
    let marco = 0;
    const paso = (ahora: number) => {
      const t = Math.min((ahora - inicio) / duracion, 1);
      setValor(Math.round(n * (1 - Math.pow(1 - t, 3)))); // frena al final
      if (t < 1) marco = requestAnimationFrame(paso);
    };
    marco = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(marco);
  }, [n]);

  return <>{valor}</>;
}
