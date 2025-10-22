import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { Interaction, Customer, ContextualSummary } from "../models";
import { invokeLLM } from "../_core/llm";

export const aiRouter = router({
  generateContextualSummary: protectedProcedure
    .input(z.object({ customerId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      try {
        // Verify customer belongs to user
        const customer = await Customer.findById(input.customerId);
        if (!customer || customer.userId !== ctx.user.id) {
          throw new Error("Customer not found or unauthorized");
        }

        // Get customer interactions
        const interactions = await Interaction.find({
          customerId: input.customerId,
        }).sort({ createdAt: 1 });

        if (interactions.length === 0) {
          return {
            summary: "Nenhuma interação registrada com este cliente.",
            keyIssues: [],
            sentiment: "neutral",
            urgency: "low",
            suggestedActions: [],
          };
        }

        // Build conversation context
        const conversationText = interactions
          .map(
            (i) =>
              `[${i.channel.toUpperCase()}] ${i.sender === "customer" ? "Cliente" : "Agente"}: ${i.message}`
          )
          .join("\n");

        // Call LLM to generate summary
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `Você é um assistente de análise de atendimento ao cliente. 
              Analise o histórico de conversas fornecido e gere um resumo contextual em JSON.
              Responda APENAS com um JSON válido, sem texto adicional.
              
              O JSON deve ter a seguinte estrutura:
              {
                "summary": "resumo conciso do histórico de interações",
                "keyIssues": ["problema 1", "problema 2"],
                "sentiment": "positive" | "neutral" | "negative",
                "urgency": "low" | "medium" | "high",
                "suggestedActions": ["ação 1", "ação 2"]
              }`,
            },
            {
              role: "user",
              content: `Analise este histórico de conversas:\n\n${conversationText}`,
            },
          ],
        });

        // Parse the response
        let parsedResponse;
        const content = response.choices[0].message.content;

        if (typeof content === "string") {
          try {
            parsedResponse = JSON.parse(content);
          } catch {
            // If parsing fails, create a default response
            parsedResponse = {
              summary: content,
              keyIssues: [],
              sentiment: "neutral",
              urgency: "medium",
              suggestedActions: [],
            };
          }
        }

        // Save or update the contextual summary
        let summary = await ContextualSummary.findOne({ customerId: input.customerId });

        if (summary) {
          Object.assign(summary, {
            ...parsedResponse,
            lastUpdated: new Date(),
          });
          await summary.save();
        } else {
          summary = new ContextualSummary({
            customerId: input.customerId,
            ...parsedResponse,
            lastUpdated: new Date(),
          });
          await summary.save();
        }

        return summary;
      } catch (error) {
        console.error("[AI] Error generating contextual summary:", error);
        throw new Error("Failed to generate contextual summary");
      }
    }),

  getContextualSummary: protectedProcedure
    .input(z.object({ customerId: z.string() }))
    .query(async ({ ctx, input }) => {
      // Verify customer belongs to user
      const customer = await Customer.findById(input.customerId);
      if (!customer || customer.userId !== ctx.user.id) {
        throw new Error("Customer not found or unauthorized");
      }

      const summary = await ContextualSummary.findOne({ customerId: input.customerId });
      return summary || null;
    }),

  analyzeSentiment: protectedProcedure
    .input(z.object({ text: z.string() }))
    .query(async ({ ctx, input }) => {
      try {
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `Você é um analisador de sentimento. Analise o texto fornecido e responda APENAS com um JSON:
              {"sentiment": "positive" | "neutral" | "negative", "confidence": 0-100}`,
            },
            {
              role: "user",
              content: input.text,
            },
          ],
        });

        const content = response.choices[0].message.content;
        if (typeof content === "string") {
          try {
            return JSON.parse(content);
          } catch {
            return { sentiment: "neutral", confidence: 50 };
          }
        }
        return { sentiment: "neutral", confidence: 50 };
      } catch (error) {
        console.error("[AI] Error analyzing sentiment:", error);
        return { sentiment: "neutral", confidence: 0 };
      }
    }),

  suggestResponse: protectedProcedure
    .input(z.object({ customerId: z.string(), lastMessage: z.string() }))
    .query(async ({ ctx, input }) => {
      try {
        // Verify customer belongs to user
        const customer = await Customer.findById(input.customerId);
        if (!customer || customer.userId !== ctx.user.id) {
          throw new Error("Customer not found or unauthorized");
        }

        // Get recent interactions for context
        const recentInteractions = await Interaction.find({
          customerId: input.customerId,
        })
          .sort({ createdAt: -1 })
          .limit(10);

        const context = recentInteractions
          .reverse()
          .map((i) => `${i.sender === "customer" ? "Cliente" : "Agente"}: ${i.message}`)
          .join("\n");

        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `Você é um assistente de suporte ao cliente. Baseado no histórico de conversas, 
              sugira uma resposta profissional e empática para o cliente.
              Responda com APENAS a resposta sugerida, sem explicações adicionais.`,
            },
            {
              role: "user",
              content: `Histórico:\n${context}\n\nÚltima mensagem do cliente: ${input.lastMessage}\n\nSugira uma resposta:`,
            },
          ],
        });

        const content = response.choices[0].message.content;
        return {
          suggestedResponse: typeof content === "string" ? content : "",
        };
      } catch (error) {
        console.error("[AI] Error suggesting response:", error);
        throw new Error("Failed to suggest response");
      }
    }),
});

