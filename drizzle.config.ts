import { defineConfig } from 'drizzle-kit'

// Only used to generate SQL migrations from the schema; wrangler applies them to D1
// (`pnpm db:migrate:local` / `pnpm db:migrate:remote`).
export default defineConfig({
  out: './drizzle',
  schema: './src/db/schema.ts',
  dialect: 'sqlite',
})
