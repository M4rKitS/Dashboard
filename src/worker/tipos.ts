import type { D1Database } from "@cloudflare/workers-types";

/** Recursos que Cloudflare entrega al Worker (ver wrangler.jsonc). */
export interface Entorno {
  DB: D1Database;
}
