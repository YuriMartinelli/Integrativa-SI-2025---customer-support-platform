import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { Customer } from "../models";

export const customersRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    const customers = await Customer.find({ userId: ctx.user.id }).sort({ createdAt: -1 });
    return customers;
  }),

  getById: protectedProcedure.input(z.object({ id: z.string() })).query(async ({ ctx, input }) => {
    const customer = await Customer.findById(input.id);
    if (!customer || customer.userId !== ctx.user.id) {
      throw new Error("Customer not found or unauthorized");
    }
    return customer;
  }),

  create: protectedProcedure
    .input(
      z.object({
        email: z.string().email(),
        name: z.string(),
        phone: z.string().optional(),
        channels: z
          .object({
            whatsapp: z.string().optional(),
            email: z.string().optional(),
            website: z.string().optional(),
          })
          .optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const customer = new Customer({
        userId: ctx.user.id,
        ...input,
      });
      await customer.save();
      return customer;
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        email: z.string().email().optional(),
        name: z.string().optional(),
        phone: z.string().optional(),
        channels: z
          .object({
            whatsapp: z.string().optional(),
            email: z.string().optional(),
            website: z.string().optional(),
          })
          .optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...updateData } = input;
      const customer = await Customer.findById(id);
      if (!customer || customer.userId !== ctx.user.id) {
        throw new Error("Customer not found or unauthorized");
      }
      Object.assign(customer, updateData);
      await customer.save();
      return customer;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const customer = await Customer.findById(input.id);
      if (!customer || customer.userId !== ctx.user.id) {
        throw new Error("Customer not found or unauthorized");
      }
      await Customer.deleteOne({ _id: input.id });
      return { success: true };
    }),

  search: protectedProcedure
    .input(z.object({ query: z.string() }))
    .query(async ({ ctx, input }) => {
      const customers = await Customer.find({
        userId: ctx.user.id,
        $or: [
          { name: { $regex: input.query, $options: "i" } },
          { email: { $regex: input.query, $options: "i" } },
          { phone: { $regex: input.query, $options: "i" } },
        ],
      }).limit(10);
      return customers;
    }),
});

