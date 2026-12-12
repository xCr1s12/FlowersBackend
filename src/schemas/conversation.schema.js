import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "ID inválido");

export const conversationIdParamsSchema = z.object({
  id: objectId,
});

export const createConversationSchema = z
  .object({
    participantId: objectId,
  })
  .strict();

export const conversationListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();
