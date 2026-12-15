import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";
import { VitePWA } from "vite-plugin-pwa";
import { instagram } from "./servidor/instagram";
import { homedir } from "node:os";
import { join } from "node:path";

// La base de datos local vive fuera de las carpetas que sincroniza iCloud. Se puede cambiar
// con la variable de entorno PANEL_DATOS.
const carpetaDatos = process.env.PANEL_DATOS ?? join(homedir(), "Library/Application Support/PanelM4rKitS/datos");

// El plugin de Cloudflare ejecuta el Worker (API y avisos) junto a la web,
// tanto en desarrollo como al compilar.
export default defineConfig({
  // node_modules es un enlace a node_modules.nosync (para que iCloud no lo sincronice):
  // conservar el enlace evita que Vite deje de tratar esas carpetas como dependencias.
  resolve: { preserveSymlinks: true },
  plugins: [
    // Lee la carpeta de Instagram (solo lectura). Va antes que el Worker.
    instagram(),
    react(),
    cloudflare({ persistState: { path: carpetaDatos } }),
    // Aplicación instalable: manifiesto y service worker que guarda la carcasa de la web.
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Panel M4rKitS.dev",
        short_name: "Panel",
        description: "Panel de control de M4rKitS.dev",
        lang: "es",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#F4F7FB",
        theme_color: "#0B1F3A",
        // Cada tamaño en versión normal y "maskable" (símbolo dentro del 60 % central).
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "/icons/icon-192-maskable.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
          { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // La API nunca se sirve desde la caché del navegador.
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
});
