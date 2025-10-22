import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { Ticket, SupportMetrics, Interaction } from "../models";

export const metricsRouter = router({
  getDashboard: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.user.id;

    // Get all tickets for the user
    const allTickets = await Ticket.find({ userId });
    const activeTickets = await Ticket.find({ userId, status: { $ne: "closed" } });
    const resolvedTickets = await Ticket.find({
      userId,
      status: "resolved",
    });

    // Calculate metrics
    const ticketsActive = activeTickets.length;
    const ticketsResolved = resolvedTickets.length;

    // Calculate average resolution time (in minutes)
    let averageResolutionTime = 0;
    if (resolvedTickets.length > 0) {
      const totalTime = resolvedTickets.reduce((acc, ticket) => {
        if (ticket.resolvedAt) {
          const time = ticket.resolvedAt.getTime() - ticket.createdAt.getTime();
          return acc + time;
        }
        return acc;
      }, 0);
      averageResolutionTime = Math.round(totalTime / resolvedTickets.length / 60000); // Convert to minutes
    }

    // Calculate first contact resolution (tickets resolved without reopening)
    const firstContactResolution =
      allTickets.length > 0 ? Math.round((ticketsResolved / allTickets.length) * 100) : 0;

    // Get recent interactions count
    const recentInteractions = await Interaction.countDocuments({
      userId,
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }, // Last 7 days
    });

    // Get tickets by priority
    const ticketsByPriority = {
      urgent: await Ticket.countDocuments({ userId, priority: "urgent", status: { $ne: "closed" } }),
      high: await Ticket.countDocuments({ userId, priority: "high", status: { $ne: "closed" } }),
      medium: await Ticket.countDocuments({ userId, priority: "medium", status: { $ne: "closed" } }),
      low: await Ticket.countDocuments({ userId, priority: "low", status: { $ne: "closed" } }),
    };

    // Get tickets by status
    const ticketsByStatus = {
      open: await Ticket.countDocuments({ userId, status: "open" }),
      in_progress: await Ticket.countDocuments({ userId, status: "in_progress" }),
      resolved: await Ticket.countDocuments({ userId, status: "resolved" }),
      closed: await Ticket.countDocuments({ userId, status: "closed" }),
    };

    return {
      ticketsActive,
      ticketsResolved,
      averageResolutionTime,
      firstContactResolution,
      recentInteractions,
      ticketsByPriority,
      ticketsByStatus,
      totalTickets: allTickets.length,
    };
  }),

  getMetricsHistory: protectedProcedure
    .input(
      z.object({
        days: z.number().default(30),
      })
    )
    .query(async ({ ctx, input }) => {
      const userId = ctx.user.id;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - input.days);

      const metrics = await SupportMetrics.find({
        userId,
        date: { $gte: startDate },
      }).sort({ date: 1 });

      return metrics;
    }),

  recordDailyMetrics: protectedProcedure.mutation(async ({ ctx }) => {
    const userId = ctx.user.id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if metrics already recorded for today
    const existingMetrics = await SupportMetrics.findOne({
      userId,
      date: today,
    });

    if (existingMetrics) {
      return existingMetrics;
    }

    // Calculate today's metrics
    const todayStart = new Date(today);
    const todayEnd = new Date(today);
    todayEnd.setDate(todayEnd.getDate() + 1);

    const resolvedToday = await Ticket.find({
      userId,
      status: "resolved",
      resolvedAt: { $gte: todayStart, $lt: todayEnd },
    });

    const activeTickets = await Ticket.countDocuments({
      userId,
      status: { $ne: "closed" },
    });

    let averageResolutionTime = 0;
    if (resolvedToday.length > 0) {
      const totalTime = resolvedToday.reduce((acc, ticket) => {
        if (ticket.resolvedAt) {
          const time = ticket.resolvedAt.getTime() - ticket.createdAt.getTime();
          return acc + time;
        }
        return acc;
      }, 0);
      averageResolutionTime = Math.round(totalTime / resolvedToday.length / 60000);
    }

    const metrics = new SupportMetrics({
      userId,
      date: today,
      ticketsResolved: resolvedToday.length,
      averageResolutionTime,
      ticketsActive: activeTickets,
      firstContactResolution: 0, // Will be calculated separately
      customerSatisfaction: 0, // Will be set from customer feedback
    });

    await metrics.save();
    return metrics;
  }),
});

