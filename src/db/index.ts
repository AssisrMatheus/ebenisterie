import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema.ts";

// Cloudflare D1 (binding `DB`), only bound when progress is stored on the server: see wrangler.jsonc.
// Tables come from the SQL migrations in ./drizzle (`pnpm db:migrate:local` / `pnpm db:migrate:remote`).
const binding = (env as { DB?: D1Database }).DB;

export const db = binding ? drizzle(binding, { schema }) : undefined;
