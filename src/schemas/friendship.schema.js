import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "ID inválido");

export const friendshipIdParamSchema = z.object({
  id: objectId,
});

export const userIdParamSchema = z.object({
  userId: objectId,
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

export const friendshipListQuerySchema = z
  .object({
    status: z.literal("pending"),
    direction: z.enum(["sent", "received"]),
  })
  .strict();

export const friendsPaginationQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(55).default(15),
  })
  .strict();
