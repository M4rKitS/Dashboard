import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";

// El plugin de Cloudflare ejecuta el Worker (API y avisos) junto a la web,
// tanto en desarrollo como al compilar.
export default defineConfig({
  plugins: [react(), cloudflare()],
});
