import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { Interaction, Customer, ContextualSummary } from "../models";

export const interactionsRouter = router({
  list: protectedProcedure
    .input(z.object({ customerId: z.string() }))
    .query(async ({ ctx, input }) => {
      // Verify customer belongs to user
      const customer = await Customer.findById(input.customerId);
      if (!customer || customer.userId !== ctx.user.id) {
        throw new Error("Customer not found or unauthorized");
      }

      const interactions = await Interaction.find({
        customerId: input.customerId,
      }).sort({ createdAt: 1 });

      return interactions;
    }),

  create: protectedProcedure
    .input(
      z.object({
        customerId: z.string(),
        channel: z.enum(["whatsapp", "email", "website", "chat"]),
        message: z.string(),
        sender: z.enum(["customer", "agent"]),
        metadata: z.record(z.string(), z.any()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify customer belongs to user
      const customer = await Customer.findById(input.customerId);
      if (!customer || customer.userId !== ctx.user.id) {
        throw new Error("Customer not found or unauthorized");
      }

      const interaction = new Interaction({
        userId: ctx.user.id,
        ...input,
      });

      await interaction.save();

      // Trigger contextual summary update if this is a customer message
      if (input.sender === "customer") {
        // This will be handled by the AI integration in a separate procedure
      }

      return interaction.toObject();
    }),

  getHistory: protectedProcedure
    .input(
      z.object({
        customerId: z.string(),
        limit: z.number().default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      // Verify customer belongs to user
      const customer = await Customer.findById(input.customerId);
      if (!customer || customer.userId !== ctx.user.id) {
        throw new Error("Customer not found or unauthorized");
      }

      const interactions = await Interaction.find({
        customerId: input.customerId,
      })
        .sort({ createdAt: 1 })
        .limit(input.limit);

      return interactions; // Already in chronological order
    }),

  getWithSummary: protectedProcedure
    .input(z.object({ customerId: z.string() }))
    .query(async ({ ctx, input }) => {
      // Verify customer belongs to user
      const customer = await Customer.findById(input.customerId);
      if (!customer || customer.userId !== ctx.user.id) {
        throw new Error("Customer not found or unauthorized");
      }

      const [interactions, summary] = await Promise.all([
        Interaction.find({ customerId: input.customerId }).sort({ createdAt: 1 }),
        ContextualSummary.findOne({ customerId: input.customerId }),
      ]);

      return {
        customer,
        interactions,
        summary,
      };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const interaction = await Interaction.findById(input.id);
      if (!interaction || interaction.userId !== ctx.user.id) {
        throw new Error("Interaction not found or unauthorized");
      }

      await Interaction.deleteOne({ _id: input.id });
      return { success: true };
    }),
});

