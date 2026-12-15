# Panel M4rKitS.dev

Panel de control del negocio, de uso local en el Mac. Muestra el seguimiento de clientes y
prospectos, la prospección, los proyectos, el calendario y los recordatorios.

## Uso diario

El panel queda encendido en **http://localhost:5180** desde que se inicia sesión en el Mac.
Se puede instalar como app desde Chrome o Safari para tenerlo en el Dock.

```bash
npm run servicio -- instalar     # lo deja encendido siempre (una sola vez)
npm run servicio -- estado       # comprueba si está en marcha
npm run servicio -- reiniciar    # lo reinicia
npm run servicio -- desinstalar  # lo quita; los datos no se tocan
npm run actualizar               # compila los últimos cambios y reinicia el servicio
```

Registro del servicio: `~/Library/Logs/PanelM4rKitS.log`.

## Datos

La base de datos vive fuera de las carpetas de iCloud, en
`~/Library/Application Support/PanelM4rKitS/datos`, y las copias de seguridad en
`~/Library/Application Support/PanelM4rKitS/copias`. Se hace una copia cada vez que arranca el
servicio (se conservan las últimas 30) y a mano con `npm run copia`.

Los datos de partida salen de `datos-iniciales.json`, que no se sube a GitHub:

```bash
npm run db:migrar   # crea o actualiza las tablas
npm run db:semilla  # carga datos-iniciales.json (sustituye proyectos, tarjetas, tareas, eventos y comentarios)
npm run db:leads    # carga los leads del CSV (una sola vez, con la tabla vacía; si no, se duplican)
```

Todo lo que se ve en el panel se añade, edita y borra desde la propia pantalla; no hace falta
volver a cargar la semilla. Cargarla sobre una base con datos reales borra lo que hayas escrito.

## Desarrollo

```bash
npm run dev         # servidor de desarrollo en http://localhost:5173
npm run build       # comprueba tipos y compila
```

Tras cualquier `npm install`, ejecutar `npm run icloud`: deja `node_modules` en una carpeta
`.nosync` para que iCloud no la duplique.

## Estructura

- `src/web`: la web (React). Una vista por archivo en `vistas/`.
- `src/worker`: la API (Hono y D1). Cada recurso en `rutas/`; las tablas en `esquema.ts`.
- `src/compartido`: vocabulario común a la web y la API.
- `migraciones`: SQL de las tablas. `scripts`: carga de datos, copias y servicio.
