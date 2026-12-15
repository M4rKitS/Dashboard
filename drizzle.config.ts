import { defineConfig } from "drizzle-kit";

// drizzle-kit solo genera los archivos SQL de migración; Wrangler los aplica a D1.
export default defineConfig({
  dialect: "sqlite",
  schema: "./src/worker/esquema.ts",
  out: "./migraciones",
});
