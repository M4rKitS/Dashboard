import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";
import { VitePWA } from "vite-plugin-pwa";

// El plugin de Cloudflare ejecuta el Worker (API y avisos) junto a la web,
// tanto en desarrollo como al compilar.
export default defineConfig({
  plugins: [
    react(),
    cloudflare(),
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
        // Falta el icono de 512 px: se añade aquí en cuanto exista el archivo de marca.
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      workbox: {
        // La API nunca se sirve desde la caché del navegador.
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
});
