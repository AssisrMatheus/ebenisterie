import type { TRPCRouterRecord } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, progressProcedure as procedure } from "./init";

// Thin API layer: validates input, then hands off to the progress service (src/progress/service.ts),
// which works against whatever store the caller put in the context.

const moduleId = z.enum(["grain", "tools", "cuts", "species", "plans", "math", "terms"]);
const dayString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const profileRouter = {
	get: procedure.query(({ ctx }) => ctx.progress.getProfile()),
	update: procedure
		.input(z.object({ name: z.string().min(1).max(40).optional(), soundOn: z.boolean().optional() }))
		.mutation(({ ctx, input }) => ctx.progress.updateProfile(input)),
	/** Buy a tip. Fails when the player can't afford it. */
	spend: procedure
		.input(z.object({ amount: z.number().int().min(1).max(50) }))
		.mutation(({ ctx, input }) => ctx.progress.spend(input.amount)),
	reset: procedure.mutation(({ ctx }) => ctx.progress.reset()),
} satisfies TRPCRouterRecord;

const progressRouter = {
	/** Record an answer: updates XP, shavings, streak and the FSRS card. */
	record: procedure
		.input(
			z.object({
				module: moduleId,
				itemKey: z.string().min(1).max(80),
				score: z.number().min(0).max(1),
				tipsUsed: z.number().int().min(0).max(10),
				durationMs: z.number().int().min(0).max(3_600_000),
				day: dayString,
				daily: dayString.optional(),
			}),
		)
		.mutation(({ ctx, input }) => ctx.progress.record(input)),

	/** Items from a module sorted for review: overdue first, then unseen, then the rest. */
	queue: procedure
		.input(z.object({ module: moduleId, keys: z.array(z.string()).max(2000) }))
		.query(({ ctx, input }) => ctx.progress.queue(input.keys)),

	stats: procedure.query(({ ctx }) => ctx.progress.stats()),

	history: procedure
		.input(z.object({ module: moduleId.optional(), limit: z.number().int().min(1).max(100).default(20) }))
		.query(({ ctx, input }) => ctx.progress.history(input)),
} satisfies TRPCRouterRecord;

const dailyRouter = {
	get: procedure.input(z.object({ day: dayString })).query(({ ctx, input }) => ctx.progress.getDaily(input.day)),
	submit: procedure
		.input(z.object({ day: dayString, grid: z.string().max(200), score: z.number().int().min(0).max(1000) }))
		.mutation(({ ctx, input }) => ctx.progress.submitDaily(input)),
	recent: procedure.query(({ ctx }) => ctx.progress.recentDaily()),
} satisfies TRPCRouterRecord;

const learnRouter = {
	progress: procedure.query(({ ctx }) => ctx.progress.lessonProgress()),
	/** Finish a guided lesson: XP (more the first time), stars, streak. */
	complete: procedure
		.input(z.object({ lessonId: z.string().min(1).max(80), score: z.number().min(0).max(1), day: dayString }))
		.mutation(({ ctx, input }) => ctx.progress.completeLesson(input)),
} satisfies TRPCRouterRecord;

export const trpcRouter = createTRPCRouter({
	learn: learnRouter,
	profile: profileRouter,
	progress: progressRouter,
	daily: dailyRouter,
});
export type TRPCRouter = typeof trpcRouter;
