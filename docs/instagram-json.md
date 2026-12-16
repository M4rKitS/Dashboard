# Formato de `dashboard/instagram.json`

Es el archivo que lee la sección **Instagram** del panel. Vive en la carpeta del proyecto de
Instagram (`PROYECTOS/Instagram_M4rKitS.dev_2026/dashboard/instagram.json`) y lo actualiza el chat
que gestiona esa carpeta, cada domingo. El panel **solo lo lee**: no lo modifica nunca.

Las casillas, las respuestas a decisiones y los resultados que apunta Marcos **no van en este
archivo**. Se guardan aparte, en la base de datos del panel, con el `id` de cada elemento como
clave. Por eso los `id` deben ser estables: si cambias un `id`, se pierde la marca asociada.

## Reglas

- Todo es opcional salvo los `id`. Lo que falte se muestra como «Pendiente». No inventes datos.
- Los `id` solo llevan letras, números y `. _ - @ :` (hasta 120 caracteres). No se repiten.
- Las fechas son `AAAA-MM-DD` y las horas `HH:MM`.
- Las horas se leen en la zona de `zona` (por defecto `Europe/Madrid`). Si algún día se escriben en
  hora de Finlandia, la pieza lleva `"zona": "Europe/Helsinki"` y el panel la convierte a la hora de España.
- Las rutas de archivos son relativas a la carpeta de Instagram. Solo se abren `png`, `jpg`, `webp`,
  `mp4` y `mov` de dentro de esa carpeta.
- Estados de una pieza: `idea`, `en preparación`, `por revisar`, `aprobado`, `programado`, `publicado`.
- `publicacion`: `programada` (sale sola) o `manual` (la sube Marcos).
- Formatos: `reel`, `carrusel`, `historias`. Idiomas: `es`, `en`.

## Ejemplo mínimo

```json
{
  "version": 1,
  "cuenta": "@m4rkits.dev",
  "actualizado": "2026-12-15",
  "zona": "Europe/Madrid",
  "semanas": [
    { "id": "2026-12-14", "desde": "2026-12-14", "hasta": "2026-12-20", "titulo": "Del 14 al 20 de diciembre", "estado": "en curso", "nota": "Mitad en inglés o más." }
  ],
  "piezas": [
    {
      "id": "p-2026-12-17-carrusel-ejemplo",
      "semana": "2026-12-14",
      "fecha": "2026-12-17",
      "hora": "19:30",
      "formato": "carrusel",
      "idioma": "es",
      "titulo": "Carrusel: ejemplo",
      "estado": "programado",
      "publicacion": "programada",
      "carpeta": "piezas/2026-12-17-carrusel-ejemplo",
      "texto": "Texto del post, tal cual se pega en Instagram.",
      "instrucciones": ["Comprueba que sale a las 19:30."],
      "archivos": { "imagenes": ["piezas/2026-12-17-carrusel-ejemplo/01.png"] },
      "tareas": [{ "id": "t-2026-12-17-ejemplo-salido", "texto": "Comprobar que ha salido", "hora": "19:45" }]
    },
    {
      "id": "p-2026-12-18-historias-ejemplo",
      "fecha": "2026-12-18",
      "hora": "11:00",
      "formato": "historias",
      "idioma": "en",
      "titulo": "Historias del viernes",
      "estado": "por revisar",
      "publicacion": "manual",
      "carpeta": "piezas/2026-12-18-historias",
      "historias": [
        {
          "archivo": "vie-1.mp4",
          "ruta": "piezas/2026-12-18-historias/vie-1.mp4",
          "descripcion": "Qué se ve en la historia.",
          "pegatina": { "tipo": "encuesta", "pregunta": "¿Pregunta?", "opciones": ["Sí", "No"], "donde": "Abajo a la derecha." }
        }
      ]
    }
  ],
  "otrasTareas": [{ "id": "t-2026-12-19-mensajes", "fecha": "2026-12-19", "texto": "Contestar mensajes" }],
  "tareasRepetidas": [{ "id": "r-interaccion", "dias": [1, 2, 3, 4, 5], "texto": "Comentar en cuentas de negocios (15 min)" }],
  "rutina": [{ "id": "rut-domingo", "cuando": "Domingo, 18:00", "tu": "Cuentas qué ha pasado.", "claude": "Propone el plan de la semana." }],
  "estrategia": {
    "objetivo": "…", "publico": "…", "idiomas": ["…"], "tono": { "resumen": "…", "pendiente": ["…"] },
    "tipos": ["…"], "ritmo": "…", "interaccion": { "cuando": "…", "reparto": ["…"], "pendiente": [] },
    "limites": ["…"], "pruebas": ["…"], "enlace": "…"
  },
  "destacadas": {
    "lista": [{ "id": "d-projects", "nombre": "Projects", "contenido": "…", "portada": "…", "estado": "hecha", "cuando": "Hecha" }],
    "comoCrear": ["Paso 1", "Paso 2"],
    "aviso": "…"
  },
  "decisiones": [
    { "id": "dec-ejemplo", "pregunta": "¿Haces esto?", "para": "2026-12-16", "antes": "Antes del miércoles", "opciones": ["Sí", "No"], "nota": "Si no, no subas X." }
  ]
}
```

Notas:

- Una pieza sin `fecha` (estado `idea`) sale en el calendario como «Ideas sin día todavía», dentro de la
  semana de su campo `semana`.
- Una decisión sin `opciones` muestra un cuadro de texto para escribir la respuesta.
- Una tarea repetida (`tareasRepetidas`) aparece los días indicados (`1` = lunes … `7` = domingo)
  y cada día tiene su propia casilla.
- Cada tarea de una pieza puede llevar `fecha` y `hora` propias; si no, usa las de la pieza.
- El panel relee el archivo cada pocos segundos: basta con guardarlo para ver el cambio.

## Leer lo que marca Marcos (desde otro chat o script)

Las marcas no están en el JSON. Se leen del servicio local del panel, solo lectura:

```bash
curl -s http://127.0.0.1:5180/api/instagram/estado
```

Devuelve (los ids son los del JSON):

```json
{
  "tareas": { "t-2026-12-15-reel-publicado": true, "r-interaccion@2026-12-15": false },
  "resultados": { "p-2026-12-15-reel-que-veo-ahora": { "visualizaciones": 120, "guardados": 12, "compartidos": null, "mensajes": null, "seguidores": null } },
  "decisiones": { "dec-mie-5": { "respuesta": "Sí, subo mie-5", "resuelta": true } }
}
```

- Una tarea que no sale en `tareas` está sin marcar. Las repetidas llevan la fecha: `id@AAAA-MM-DD`.
- `null` en un resultado significa que Marcos no lo ha apuntado.
- Solo funciona con el Mac encendido y el servicio del panel en marcha. Si no responde, no hay datos.
- Es solo para leer: no uses `PUT` ni cambies nada desde fuera.

## Archivo ausente o roto

Si falta el archivo o no es JSON válido, la sección lo dice con una explicación corta y un botón
para volver a probar. Mientras tanto sigue mostrando lo último que pudo leer.

## Variables de entorno (solo para pruebas)

- `PANEL_INSTAGRAM`: carpeta del proyecto de Instagram.
- `PANEL_INSTAGRAM_JSON`: ruta de otro JSON, para probar sin tocar el real.
