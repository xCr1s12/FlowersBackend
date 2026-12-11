import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "ID inválido");

export const messageIdParamsSchema = z.object({
  id: objectId,
});

export const createMessageSchema = z
  .object({
    conversationId: objectId,
    text: z
      .string()
      .trim()
      .min(1, "El mensaje no puede estar vacío")
      .max(2000, "El mensaje no puede superar 2000 caracteres"),
  })
  .strict();

export const deleteMessageSchema = z
  .object({
    scope: z.enum(["me", "everyone"]),
  })
  .strict();
