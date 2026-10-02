import { initTRPC, TRPCError } from '@trpc/server'
import superjson from 'superjson'
import { createProgressService, ProgressError } from '#/progress/service'
import type { ProgressStore } from '#/progress/store'

/** Whoever runs the router picks the store: D1 on the server, localStorage in the browser, … */
export interface TRPCContext {
  store: ProgressStore
}

const t = initTRPC.context<TRPCContext>().create({
  transformer: superjson,
  // with the local store the router runs in the browser (root-provider.tsx)
  allowOutsideOfServer: true,
})

export const createTRPCRouter = t.router
export const publicProcedure = t.procedure

/** Procedures with `ctx.progress`, the game rules bound to the context's store. */
export const progressProcedure = t.procedure.use(async ({ ctx, next }) => {
  const result = await next({ ctx: { progress: createProgressService(ctx.store) } })
  const cause = result.ok ? undefined : result.error.cause
  if (cause instanceof ProgressError) {
    throw new TRPCError({ code: 'PRECONDITION_FAILED', message: cause.code, cause })
  }
  return result
})
