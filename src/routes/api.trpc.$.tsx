import { fetchRequestHandler } from '@trpc/server/adapters/fetch'
import { db } from '#/db'
import { trpcRouter } from '#/integrations/trpc/router'
import { createDrizzleStore } from '#/progress/adapters/drizzle'
import { createFileRoute } from '@tanstack/react-router'

// Only used with VITE_PROGRESS_STORE=server; by default the router runs in the browser on localStorage.
const store = db && createDrizzleStore(db)

function handler({ request }: { request: Request }) {
  if (!store) {
    return Response.json({ error: 'No server-side progress store: bind a D1 database as `DB`.' }, { status: 501 })
  }
  return fetchRequestHandler({
    req: request,
    router: trpcRouter,
    endpoint: '/api/trpc',
    createContext: () => ({ store }),
    // progress.queue is sent as POST (see root-provider.tsx)
    allowMethodOverride: true,
  })
}

export const Route = createFileRoute('/api/trpc/$')({
  server: {
    handlers: {
      GET: handler,
      POST: handler,
    },
  },
})
