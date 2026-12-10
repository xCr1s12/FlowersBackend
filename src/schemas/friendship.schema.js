import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "ID inválido");

export const friendshipIdParamsSchema = z.object({
  id: objectId,
});

export const createFriendshipSchema = z
  .object({
    recipientId: objectId,
  })
  .strict();

export const updateFriendshipStatusSchema = z
  .object({
    status: z.enum(["accepted", "blocked"]),
  })
  .strict();
