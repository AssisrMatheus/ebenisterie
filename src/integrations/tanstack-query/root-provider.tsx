import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import superjson from 'superjson'
import {
  createTRPCClient,
  httpBatchStreamLink,
  httpLink,
  splitLink,
  type TRPCLink,
  unstable_localLink,
} from '@trpc/client'
import { createTRPCOptionsProxy } from '@trpc/tanstack-react-query'

import { type TRPCRouter, trpcRouter } from '#/integrations/trpc/router'
import { TRPCProvider } from '#/integrations/trpc/react'
import { createLocalStorageStore } from '#/progress/adapters/local-storage'
import type { ProgressStore } from '#/progress/store'

function getUrl() {
  const base = (() => {
    if (typeof window !== 'undefined') return ''
    return `http://localhost:${process.env.PORT ?? 3000}`
  })()
  return `${base}/api/trpc`
}

/** "server": the router runs on the Worker against D1. */
function serverLink(): TRPCLink<TRPCRouter> {
  // the review queue sends every item key of a module (up to 2000, « Lexique » has ~1400): too long
  // for a GET URL (431), so that query goes as a POST
  return splitLink({
    condition: (op) => op.path === 'progress.queue',
    true: httpLink({ transformer: superjson, url: getUrl(), methodOverride: 'POST' }),
    false: httpBatchStreamLink({ transformer: superjson, url: getUrl() }),
  })
}

/** "local" (default): the same router runs in the browser against localStorage. No server, no database. */
function localLink(): TRPCLink<TRPCRouter> {
  let store: ProgressStore | undefined
  return unstable_localLink({
    router: trpcRouter,
    transformer: superjson,
    createContext: async () => {
      store ??= createLocalStorageStore()
      return { store }
    },
  })
}

export const trpcClient = createTRPCClient<TRPCRouter>({
  links: [import.meta.env.VITE_PROGRESS_STORE === 'server' ? serverLink() : localLink()],
})

export function getContext() {
  const queryClient = new QueryClient({
    defaultOptions: {
      dehydrate: { serializeData: superjson.serialize },
      hydrate: { deserializeData: superjson.deserialize },
    },
  })

  const serverHelpers = createTRPCOptionsProxy({
    client: trpcClient,
    queryClient: queryClient,
  })
  const context = {
    queryClient,
    trpc: serverHelpers,
  }

  return context
}

export default function TanstackQueryProvider({
  children,
  context,
}: {
  children: ReactNode
  context: ReturnType<typeof getContext>
}) {
  const { queryClient } = context

  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        {children}
      </TRPCProvider>
    </QueryClientProvider>
  )
}
