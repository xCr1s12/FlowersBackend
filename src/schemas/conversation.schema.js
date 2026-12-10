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
