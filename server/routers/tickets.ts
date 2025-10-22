import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { Ticket, Customer } from "../models";

export const ticketsRouter = router({
  list: protectedProcedure
    .input(
      z.object({
        status: z.enum(["open", "in_progress", "resolved", "closed"]).optional(),
        priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const filter: any = { userId: ctx.user.id };
      if (input.status) filter.status = input.status;
      if (input.priority) filter.priority = input.priority;

      const tickets = await Ticket.find(filter)
        .populate("customerId", "name email phone")
        .sort({ createdAt: -1 });
      return tickets;
    }),

  getById: protectedProcedure.input(z.object({ id: z.string() })).query(async ({ ctx, input }) => {
    const ticket = await Ticket.findById(input.id).populate("customerId");
    if (!ticket || ticket.userId !== ctx.user.id) {
      throw new Error("Ticket not found or unauthorized");
    }
    return ticket;
  }),

  create: protectedProcedure
    .input(
      z.object({
        customerId: z.string(),
        title: z.string(),
        description: z.string(),
        channel: z.enum(["whatsapp", "email", "website", "chat"]),
        priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
        tags: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify customer belongs to the user
      const customer = await Customer.findById(input.customerId);
      if (!customer || customer.userId !== ctx.user.id) {
        throw new Error("Customer not found or unauthorized");
      }

      const ticket = new Ticket({
        userId: ctx.user.id,
        ...input,
        status: "open",
      });
      await ticket.save();
      return ticket.populate("customerId");
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        status: z.enum(["open", "in_progress", "resolved", "closed"]).optional(),
        priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
        title: z.string().optional(),
        description: z.string().optional(),
        tags: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...updateData } = input;
      const ticket = await Ticket.findById(id);
      if (!ticket || ticket.userId !== ctx.user.id) {
        throw new Error("Ticket not found or unauthorized");
      }

      // If resolving, set resolvedAt
      if (updateData.status === "resolved" && !ticket.resolvedAt) {
        (updateData as any).resolvedAt = new Date();
      }

      Object.assign(ticket, updateData);
      await ticket.save();
      return ticket.populate("customerId");
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const ticket = await Ticket.findById(input.id);
      if (!ticket || ticket.userId !== ctx.user.id) {
        throw new Error("Ticket not found or unauthorized");
      }
      await Ticket.deleteOne({ _id: input.id });
      return { success: true };
    }),

  getByCustomer: protectedProcedure
    .input(z.object({ customerId: z.string() }))
    .query(async ({ ctx, input }) => {
      const customer = await Customer.findById(input.customerId);
      if (!customer || customer.userId !== ctx.user.id) {
        throw new Error("Customer not found or unauthorized");
      }

      const tickets = await Ticket.find({ customerId: input.customerId }).sort({
        createdAt: -1,
      });
      return tickets;
    }),
});

