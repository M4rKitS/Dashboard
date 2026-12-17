# 🧭 Dashboard M4rKitS.dev

🌐 [🇬🇧 English](README.md) · **🇪🇸 Español**

> Un panel de control **local** para llevar un negocio freelance de desarrollo web: clientes, prospección, proyectos, calendario, recordatorios y el plan de Instagram, todo en una sola pantalla.

![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Hono](https://img.shields.io/badge/Hono-API-E36002?logo=hono&logoColor=white)
![Cloudflare D1](https://img.shields.io/badge/Cloudflare-Workers%20%2B%20D1-F38020?logo=cloudflare&logoColor=white)
![Drizzle](https://img.shields.io/badge/Drizzle-ORM-C5F74F)
![PWA](https://img.shields.io/badge/PWA-instalable-5A0FC8?logo=pwa&logoColor=white)

> 🧪 **Todas las capturas y el vídeo de este README usan datos de ejemplo inventados** (negocios, personas y fechas ficticios). No se muestra información real de clientes.

---

## ✨ ¿Para qué sirve?

Cuando trabajas por tu cuenta, la información se reparte entre hojas de cálculo, notas, el calendario y la cabeza. Este panel junta lo que importa del negocio en un solo sitio, sin servicios de pago ni cuentas de terceros:

- 👥 **Saber en qué punto está cada cliente o prospecto** y cuál es el siguiente paso.
- 🔎 **Ordenar la prospección**: qué negocios no tienen web, a quién escribir hoy.
- 🧱 **Tener a mano cada proyecto**: estado, demo, tecnologías, repositorio y notas.
- 🗓️ **No perder fechas**: agenda y recordatorios con repetición.
- 📸 **Saber qué publicar hoy en Instagram**, con los textos para copiar y los pasos.

Es de uso personal y funciona **solo en el ordenador**: no hay servidor en internet, ni registro de usuarios, ni nada que mantener fuera de casa.

## 🎬 Recorrido en vídeo

<p align="center">
  <a href="docs/video/panel-demo.mp4"><img src="docs/video/panel-demo.gif" alt="Recorrido animado por el panel" width="760"></a>
</p>

*Pulsa la animación para abrir el vídeo completo (55 s, MP4, 2560×1600).* El recorrido pasa por el resumen, arrastra una tarjeta entre etapas del seguimiento, enseña la prospección y el calendario, marca una tarea en Instagram › Hoy, abre la ficha de una publicación con su vista previa y el botón de copiar, cambia a la vista de mes y termina enseñando cómo el panel se actualiza solo cuando cambia el archivo del plan.

## 📸 Capturas

*Capturadas en resolución retina (2560×1600), así que se ven nítidas al ampliarlas.*

| | |
|---|---|
| **📊 Resumen**<br>![Resumen](docs/capturas/01-resumen.png) | **🧲 Seguimiento** (tarjetas que se arrastran entre etapas)<br>![Seguimiento](docs/capturas/02-seguimiento.png) |
| **🔎 Prospección**<br>![Prospección](docs/capturas/03-prospeccion.png) | **🧱 Proyectos**<br>![Proyectos](docs/capturas/04-proyectos.png) |
| **🗓️ Calendario**<br>![Calendario](docs/capturas/05-calendario.png) | **⏰ Recordatorios**<br>![Recordatorios](docs/capturas/06-recordatorios.png) |
| **📸 Instagram · Hoy**<br>![Instagram, hoy](docs/capturas/07-instagram-hoy.png) | **📅 Instagram · Calendario**<br>![Instagram, calendario](docs/capturas/08-instagram-calendario.png) |
| **🧾 Ficha de una publicación**<br>![Ficha de publicación](docs/capturas/09-instagram-ficha.png) | **🤔 Decisiones pendientes**<br>![Decisiones](docs/capturas/10-instagram-decisiones.png) |
| **🧭 Por dónde llegan los clientes y por qué dicen que no**<br>![Qué te funciona](docs/capturas/12-resumen-analisis.png) | **🙅 Apuntar un rechazo en una tarjeta**<br>![Rechazo en una tarjeta](docs/capturas/13-ficha-rechazo.png) |

Y pensado también para el móvil, con botones grandes:

<p align="center"><img src="docs/capturas/11-movil-hoy.jpg" alt="Vista móvil de la sección Hoy de Instagram" width="280"></p>

## 🧩 Secciones

| Sección | Qué hace |
|---|---|
| 📊 **Resumen** | Cifras del negocio, tareas de la semana, próximos recordatorios y una tarjeta *Qué te funciona*: por qué canal llegan los clientes y por qué te dicen que no. |
| 🧲 **Seguimiento** | Tablero por etapas (Prospecto → Contactado → Propuesta → Cliente → En desarrollo → Entregado) con arrastrar y soltar. Cada tarjeta guarda por dónde llegó el cliente (Instagram, recomendación, prospección en frío…) y, si dice que no, el motivo. |
| 🔎 **Prospección** | Tus prospectos con tipo de negocio y una lista de empresas importada de un CSV, con filtros y seguimiento de cada una. |
| 🧱 **Proyectos** | Clientes y proyectos propios, con ficha por pestañas, comentarios con fecha. |
| 🗓️ **Calendario** | Agenda mensual; los «siguientes pasos» con fecha de las tarjetas aparecen solos. |
| ⏰ **Recordatorios** | Avisos con fecha, hora y repetición (diaria, semanal, mensual), que salen como notificación del Mac. |
| 📸 **Instagram** | Plan de publicaciones: qué hacer hoy, calendario, fichas, rutina, estrategia, destacadas, decisiones y resultados. |

Todo se **añade, edita y borra desde la propia pantalla**.

## 🏗️ Cómo está hecho

```mermaid
flowchart LR
  N["🌐 Navegador / PWA<br>React 19 + react-router"] -->|"/api/*"| W["⚙️ Worker (Hono)<br>validación + rutas"]
  W --> D[("🗄️ D1 · SQLite local<br>Drizzle ORM")]
  N -->|"/api/instagram/datos<br>/api/instagram/archivo"| P["🟢 Plugin de Vite (Node)<br>solo lectura"]
  P --> F["📁 instagram.json<br>vídeos e imágenes"]
```

### 🧰 Tecnologías

| Capa | Qué se usa | Por qué |
|---|---|---|
| Interfaz | **React 19**, **react-router 8** (modo librería), **TypeScript 7** | Una vista por archivo, tipos compartidos con la API. |
| Estilos | **CSS propio** con variables (`tokens.css`), sin framework de UI | Control total del diseño. Tipografías Barlow y Fraunces. |
| Compilación | **Vite 8** | Arranque rápido y un solo comando para web y API. |
| API | **Hono** sobre el runtime de **Cloudflare Workers** | Rutas pequeñas y tipadas; el mismo código podría desplegarse en Cloudflare. |
| Base de datos | **Cloudflare D1** (SQLite local) con **Drizzle ORM** | Esquema en TypeScript y migraciones SQL versionadas. |
| App instalable | **vite-plugin-pwa** | Se instala como app en el Dock y guarda la carcasa de la web. |
| Servicio | **LaunchAgent de macOS** | El panel arranca solo al iniciar sesión y se levanta si se cae. |

### 💡 Decisiones de diseño que merece la pena contar

1. **Un único Worker sirve la web y la API.** Con `@cloudflare/vite-plugin`, el Worker de Hono y la web de React corren juntos en desarrollo y al compilar. Un solo proceso, un solo puerto.
2. **Vocabulario compartido.** Etapas, categorías y estados viven en `src/compartido/modelo.ts` y los usan a la vez la API (para validar) y la web (para pintar). Cambiar una etapa es cambiar un sitio.
3. **Validación en el servidor.** Cada `POST` y `PATCH` pasa por validadores pequeños que recortan textos, comprueban fechas y rechazan valores fuera del vocabulario.
4. **La API solo acepta peticiones locales.** Un middleware comprueba `Host` y `Origin`: solo `localhost`, `127.0.0.1` y `::1`. Así otra web abierta en el navegador no puede leer los datos.
5. **Leer archivos desde Node, no desde el Worker.** El runtime de Workers no tiene sistema de archivos. Para enseñar el plan de Instagram (un JSON y sus vídeos e imágenes) hay un **plugin de Vite en Node** que sirve dos rutas de solo lectura: con lista blanca de extensiones, comprobación de que la ruta real (`realpath`) no sale de la carpeta permitida, soporte de `Range` para reproducir vídeo y la misma comprobación de host y origen.
6. **El contenido y las marcas se guardan por separado.** El plan de Instagram vive en un JSON que actualiza otra herramienta cada semana. Lo que marca el usuario (casillas, respuestas, resultados) se guarda en la base de datos con el **`id` estable** de cada elemento como clave. Así el JSON puede cambiar sin perder nada de lo marcado.
7. **Interfaz optimista con vuelta atrás.** Al marcar una casilla se ve el cambio al instante; si el guardado falla, se deshace y se avisa.
8. **Datos fuera de iCloud.** La carpeta del proyecto está en un escritorio sincronizado, así que la base de datos vive en `~/Library/Application Support` y `node_modules` se mueve a una carpeta `.nosync`. Se evitan bases corruptas y archivos duplicados.
9. **Copias de seguridad automáticas.** Se hace una copia cada vez que arranca el servicio (se conservan las últimas 30) y otra a mano con `npm run copia`.
10. **Accesibilidad y movimiento.** HTML semántico, pestañas con roles ARIA, foco visible y las animaciones se desactivan con `prefers-reduced-motion`.

### 📂 Estructura del proyecto

```text
.
├── src/
│   ├── web/                 # La web (React)
│   │   ├── vistas/          #   Una vista por archivo (+ su CSS)
│   │   ├── componentes/     #   Piezas reutilizables: formularios, cabecera, menú…
│   │   ├── instagram/       #   Lógica de la sección Instagram (datos, fechas, tareas)
│   │   ├── datos/           #   Proveedor de datos y tipos de la API
│   │   └── estilos/         #   Variables de diseño, base, layout y efectos
│   ├── worker/              # La API (Hono + D1)
│   │   ├── rutas/           #   Una ruta por recurso
│   │   └── esquema.ts       #   Tablas en TypeScript (Drizzle)
│   └── compartido/          # Vocabulario común a la web y a la API
├── servidor/                # Plugin de Vite en Node (lectura de la carpeta de Instagram)
├── migraciones/             # SQL de las tablas, versionado
├── scripts/                 # Servicio, copias de seguridad, carga de datos y demo
├── demo/                    # Diapositivas de ejemplo para el modo demo
└── docs/                    # Documentación y capturas
```

## 🖥️ Uso diario

El panel queda encendido en **http://localhost:5180** desde que se inicia sesión en el Mac. Se puede instalar como app desde Chrome o Safari para tenerlo en el Dock.

```bash
npm run servicio -- instalar     # lo deja encendido siempre (una sola vez)
npm run servicio -- estado       # comprueba si está en marcha
npm run servicio -- reiniciar    # lo reinicia
npm run servicio -- desinstalar  # lo quita; los datos no se tocan
npm run actualizar               # compila los últimos cambios y reinicia el servicio
```

Registro del servicio: `~/Library/Logs/PanelM4rKitS.log`.

🔔 **Los recordatorios** te llegan como notificación del Mac: un pequeño script (`scripts/avisos.mjs`) arranca con el servicio, mira cada 30 segundos y muestra un mensaje genérico a la hora indicada (a las 9:00 si no hay hora), sin nombres de clientes. Si lo marcas como hecho, deja de avisar.

## 🗄️ Datos

La base de datos vive en `~/Library/Application Support/PanelM4rKitS/datos` y las copias de seguridad en `~/Library/Application Support/PanelM4rKitS/copias`. Se puede cambiar la carpeta de datos con la variable `PANEL_DATOS`.

```bash
npm run db:migrar   # crea o actualiza las tablas
npm run db:semilla  # carga datos-iniciales.json (sustituye proyectos, tarjetas, tareas, eventos y comentarios)
npm run db:leads    # carga la lista de empresas desde un CSV (una sola vez, con la tabla vacía)
npm run copia       # copia de seguridad a mano
npm run db:generar  # genera una migración nueva tras cambiar esquema.ts
```

Los datos reales (`datos-iniciales.json`, `semilla.sql`, `leads.sql`) **no se suben al repositorio**. Cargar la semilla sobre una base con datos reales borra lo que hayas escrito.

## 📸 La sección Instagram, en detalle

El plan de publicaciones no se escribe en el panel: lo prepara otra herramienta en un archivo `dashboard/instagram.json`, que el panel **lee** y presenta. Lo que marca el usuario se guarda aparte, en la base de datos.

- 🗂️ Formato del JSON, reglas de ids y ejemplo: [`docs/instagram-json.md`](docs/instagram-json.md).
- 🕘 Todas las horas se enseñan en la zona horaria de España, aunque el plan esté escrito en otra.
- 🙅 El panel **no publica nada, no se conecta a Instagram y no pide contraseñas**. Las historias se suben a mano.
- 🔁 Se refresca solo: basta con guardar el JSON para ver el cambio.
- 🧪 Variables para pruebas: `PANEL_INSTAGRAM` (carpeta) y `PANEL_INSTAGRAM_JSON` (otro JSON).

## 🛠️ Desarrollo

```bash
npm run dev         # servidor de desarrollo en http://localhost:5173
npm run typecheck   # comprueba los tipos
npm run demo        # arranca el panel con datos de ejemplo inventados (se usó para las capturas y el vídeo)
npm run build       # comprueba tipos y compila
```

Tras cualquier `npm install` en una carpeta sincronizada con iCloud, ejecuta `npm run icloud`: deja `node_modules` en una carpeta `.nosync` para que no se duplique.

## 🔒 Privacidad y seguridad

- 🏠 Solo uso local: la API rechaza peticiones que no vengan de esta máquina.
- 🙈 Solo información del negocio: nada de datos bancarios, gastos personales ni credenciales.
- 🔑 Ningún secreto ni token en el código.
- 🧾 Los datos reales no están en el repositorio; el modo demo usa datos inventados.

## 🧭 Siguientes pasos y límites

- Todavía no hay pruebas automáticas; se ha probado a mano en escritorio y móvil.
- Está pensado para un solo usuario y un solo equipo: no hay cuentas ni sincronización entre dispositivos.
