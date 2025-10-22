import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { customersRouter } from "./routers/customers";
import { ticketsRouter } from "./routers/tickets";
import { interactionsRouter } from "./routers/interactions";
import { metricsRouter } from "./routers/metrics";
import { aiRouter } from "./routers/ai";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  customers: customersRouter,
  tickets: ticketsRouter,
  interactions: interactionsRouter,
  metrics: metricsRouter,
  ai: aiRouter,
});

export type AppRouter = typeof appRouter;

