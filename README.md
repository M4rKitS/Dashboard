# 🧭 Dashboard M4rKitS.dev

🌐 **🇬🇧 English** · [🇪🇸 Español](README.es.md)

> A **local** control panel for running a freelance web development business: clients, prospecting, projects, calendar, reminders and the Instagram content plan, all on one screen.

![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Hono](https://img.shields.io/badge/Hono-API-E36002?logo=hono&logoColor=white)
![Cloudflare D1](https://img.shields.io/badge/Cloudflare-Workers%20%2B%20D1-F38020?logo=cloudflare&logoColor=white)
![Drizzle](https://img.shields.io/badge/Drizzle-ORM-C5F74F)
![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?logo=pwa&logoColor=white)

> 🧪 **Every screenshot and the video in this README use invented sample data** (made-up businesses, people and dates). No real client information is shown.
> 🌍 The app interface is in Spanish, since it is built for a Spanish-speaking owner.

---

## ✨ What is it for?

When you work for yourself, information ends up spread across spreadsheets, notes, a calendar and your head. This panel brings the things that matter into one place, with no paid services or third-party accounts:

- 👥 **Know where each client or prospect stands** and what the next step is.
- 🔎 **Organise prospecting**: which businesses have no website, who to write to today.
- 🧱 **Keep every project at hand**: status, demo, tech stack, repository and notes.
- 🗓️ **Never miss a date**: agenda and reminders with repetition.
- 📸 **Know what to post on Instagram today**, with copy-ready captions and step-by-step instructions.

It is for personal use and runs **only on the owner's computer**: no public server, no user accounts, nothing to maintain outside the machine.

## 🎬 Video tour

<p align="center">
  <a href="docs/video/panel-demo.mp4"><img src="docs/video/panel-demo.gif" alt="Animated tour of the panel" width="760"></a>
</p>

*Click the animation to open the full video (55 s, MP4, 2560×1600).* The tour goes through the overview, drags a card between pipeline stages, browses prospecting and the calendar, ticks a task in Instagram › Today, opens a post page with its slide preview and copy button, switches to the month view, and finally shows the panel updating by itself when the plan file changes.

## 📸 Screenshots

*Captured at retina resolution (2560×1600), so they stay sharp when you zoom in.*

| | |
|---|---|
| **📊 Overview**<br>![Overview](docs/capturas/01-resumen.png) | **🧲 Pipeline** (cards you drag between stages)<br>![Pipeline](docs/capturas/02-seguimiento.png) |
| **🔎 Prospecting**<br>![Prospecting](docs/capturas/03-prospeccion.png) | **🧱 Projects**<br>![Projects](docs/capturas/04-proyectos.png) |
| **🗓️ Calendar**<br>![Calendar](docs/capturas/05-calendario.png) | **⏰ Reminders**<br>![Reminders](docs/capturas/06-recordatorios.png) |
| **📸 Instagram · Today**<br>![Instagram, today](docs/capturas/07-instagram-hoy.png) | **📅 Instagram · Calendar**<br>![Instagram, calendar](docs/capturas/08-instagram-calendario.png) |
| **🧾 A post's detail page**<br>![Post detail](docs/capturas/09-instagram-ficha.png) | **🤔 Pending decisions**<br>![Decisions](docs/capturas/10-instagram-decisiones.png) |
| **🧭 Where clients come from and why they say no**<br>![What works](docs/capturas/12-resumen-analisis.png) | **🙅 Noting a rejection on a card**<br>![Rejection on a card](docs/capturas/13-ficha-rechazo.png) |

Also designed for mobile, with big tap targets:

<p align="center"><img src="docs/capturas/11-movil-hoy.jpg" alt="Mobile view of the Instagram Today screen" width="280"></p>

## 🧩 Sections

| Section | What it does |
|---|---|
| 📊 **Overview** (*Resumen*) | Business figures, this week's tasks, upcoming reminders and a *What works* card: which channel brings clients and why prospects say no. |
| 🧲 **Pipeline** (*Seguimiento*) | Stage board (Prospect → Contacted → Proposal → Client → In development → Delivered) with drag and drop. Each card records how the client arrived (Instagram, referral, cold outreach…) and, if they decline, the reason. |
| 🔎 **Prospecting** (*Prospección*) | Your own prospects with business type, plus a list of companies imported from a CSV, with filters and per-company follow-up. |
| 🧱 **Projects** (*Proyectos*) | Clients and personal projects, with tabbed detail pages, dated comments. |
| 🗓️ **Calendar** (*Calendario*) | Monthly agenda; the dated "next steps" of the pipeline cards show up automatically. |
| ⏰ **Reminders** (*Recordatorios*) | Alerts with date, time and repetition (daily, weekly, monthly), shown as Mac notifications. |
| 📸 **Instagram** | Content plan: what to do today, calendar, post pages, routine, strategy, highlights, decisions and results. |

Everything can be **added, edited and deleted from the screen itself**.

## 🏗️ How it is built

```mermaid
flowchart LR
  N["🌐 Browser / PWA<br>React 19 + react-router"] -->|"/api/*"| W["⚙️ Worker (Hono)<br>validation + routes"]
  W --> D[("🗄️ D1 · local SQLite<br>Drizzle ORM")]
  N -->|"/api/instagram/datos<br>/api/instagram/archivo"| P["🟢 Vite plugin (Node)<br>read-only"]
  P --> F["📁 instagram.json<br>videos and images"]
```

### 🧰 Tech stack

| Layer | What is used | Why |
|---|---|---|
| UI | **React 19**, **react-router 8** (library mode), **TypeScript 7** | One view per file, types shared with the API. |
| Styling | **Plain CSS** with variables (`tokens.css`), no UI framework | Full control of the design. Barlow and Fraunces typefaces. |
| Build | **Vite 8** | Fast start-up and one command for web and API. |
| API | **Hono** on the **Cloudflare Workers** runtime | Small, typed routes; the same code could be deployed to Cloudflare. |
| Database | **Cloudflare D1** (local SQLite) with **Drizzle ORM** | Schema in TypeScript and versioned SQL migrations. |
| Installable app | **vite-plugin-pwa** | Installs as a Dock app and caches the app shell. |
| Service | **macOS LaunchAgent** | The panel starts at login and comes back up if it crashes. |

### 💡 Design decisions worth telling

1. **One Worker serves both the web and the API.** With `@cloudflare/vite-plugin`, the Hono Worker and the React app run together in development and in the build. One process, one port.
2. **Shared vocabulary.** Stages, categories and statuses live in `src/compartido/modelo.ts`, used by the API (to validate) and the web (to render) at once. Renaming a stage means changing one place.
3. **Server-side validation.** Every `POST` and `PATCH` goes through small validators that trim text, check dates and reject values outside the vocabulary.
4. **The API only accepts local requests.** A middleware checks `Host` and `Origin`: only `localhost`, `127.0.0.1` and `::1`. That way, another website open in the browser cannot read the data.
5. **Reading files from Node, not from the Worker.** The Workers runtime has no file system. To show the Instagram plan (a JSON file plus videos and images) there is a **Vite plugin running in Node** that serves two read-only routes: extension allow-list, a `realpath` check so the file cannot escape the allowed folder, `Range` support to play video, and the same host and origin check.
6. **Content and user marks are stored separately.** The Instagram plan lives in a JSON file that another tool updates every week. What the user marks (checkboxes, answers, results) is stored in the database keyed by each element's **stable `id`**. The JSON can change without losing anything the user has marked.
7. **Optimistic UI with rollback.** Ticking a checkbox shows the change instantly; if saving fails, it is undone and the user is told.
8. **Data outside iCloud.** The project folder sits on a synced desktop, so the database lives in `~/Library/Application Support` and `node_modules` is moved into a `.nosync` folder. This avoids corrupted databases and duplicated files.
9. **Automatic backups.** A copy is made every time the service starts (the last 30 are kept), and another by hand with `npm run copia`.
10. **Accessibility and motion.** Semantic HTML, tabs with ARIA roles, visible focus, and animations switched off with `prefers-reduced-motion`.

### 📂 Project structure

```text
.
├── src/
│   ├── web/                 # The web app (React)
│   │   ├── vistas/          #   One view per file (+ its CSS)
│   │   ├── componentes/     #   Reusable pieces: forms, header, menu…
│   │   ├── instagram/       #   Instagram section logic (data, dates, tasks)
│   │   ├── datos/           #   Data provider and API types
│   │   └── estilos/         #   Design tokens, base, layout and effects
│   ├── worker/              # The API (Hono + D1)
│   │   ├── rutas/           #   One route file per resource
│   │   └── esquema.ts       #   Tables in TypeScript (Drizzle)
│   └── compartido/          # Vocabulary shared by the web app and the API
├── servidor/                # Vite plugin in Node (reads the Instagram folder)
├── migraciones/             # Versioned SQL for the tables
├── scripts/                 # Service, backups, data loading and demo
├── demo/                    # Sample slides for demo mode
└── docs/                    # Documentation and screenshots
```

## 🖥️ Daily use

The panel stays on at **http://localhost:5180** from the moment you log in to the Mac. You can install it as an app from Chrome or Safari to keep it in the Dock.

```bash
npm run servicio -- instalar     # keeps it always on (once)
npm run servicio -- estado       # checks that it is running
npm run servicio -- reiniciar    # restarts it
npm run servicio -- desinstalar  # removes it; data is not touched
npm run actualizar               # builds the latest changes and restarts the service
```

Service log: `~/Library/Logs/PanelM4rKitS.log`.

🔔 **Reminders** reach you as Mac notifications: a small script (`scripts/avisos.mjs`) starts with the service, checks every 30 seconds and shows a generic message at the set time (9:00 if there is none), with no client names. Marking a reminder as done stops it.

## 🗄️ Data

The database lives in `~/Library/Application Support/PanelM4rKitS/datos` and backups in `~/Library/Application Support/PanelM4rKitS/copias`. The data folder can be changed with the `PANEL_DATOS` variable.

```bash
npm run db:migrar   # creates or updates the tables
npm run db:semilla  # loads datos-iniciales.json (replaces projects, cards, tasks, events and comments)
npm run db:leads    # loads the company list from a CSV (once, with the table empty)
npm run copia       # manual backup
npm run db:generar  # generates a new migration after changing esquema.ts
```

The real data files (`datos-iniciales.json`, `semilla.sql`, `leads.sql`) are **not committed to the repository**. Loading the seed over a database with real data deletes what you have written.

## 📸 The Instagram section in detail

The content plan is not written inside the panel: another tool prepares it in a `dashboard/instagram.json` file, which the panel **reads** and presents. What the user marks is stored separately, in the database.

- 🗂️ JSON format, id rules and an example: [`docs/instagram-json.md`](docs/instagram-json.md) *(in Spanish)*.
- 🕘 Every time is shown in Spain's time zone, even if the plan is written in another one.
- 🙅 The panel **publishes nothing, never connects to Instagram and never asks for passwords**. Stories are uploaded by hand.
- 🔁 It refreshes by itself: saving the JSON is enough to see the change.
- 🧪 Variables for testing: `PANEL_INSTAGRAM` (folder) and `PANEL_INSTAGRAM_JSON` (another JSON file).

## 🛠️ Development

```bash
npm run dev         # development server at http://localhost:5173
npm run typecheck   # type check
npm run demo        # starts the panel with invented sample data (used for the screenshots and the video)
npm run build       # type check and build
```

After any `npm install` in an iCloud-synced folder, run `npm run icloud`: it moves `node_modules` into a `.nosync` folder so it is not duplicated.

## 🔒 Privacy and security

- 🏠 Local use only: the API rejects requests that do not come from this machine.
- 🙈 Business information only: no banking details, personal expenses or credentials.
- 🔑 No secrets or tokens in the code.
- 🧾 Real data is not in the repository; demo mode uses invented data.

## 🧭 Next steps and limits

- There are no automated tests yet; it has been tested by hand on desktop and mobile.
- It is meant for a single user on a single machine: no accounts and no syncing between devices.
