import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "ID inválido");

export const likeIdParamsSchema = z.object({
  id: objectId,
});

export const userLikeStatusParamsSchema = z.object({
  id: objectId,
});

export const rankingQuerySchema = z.object({
  limit: z.coerce.number().int().positive("El límite debe ser un entero positivo").optional(),
});

export const rankingUserParamsSchema = z.object({
  userId: objectId,
});

export const createLikeSchema = z
  .object({
    targetType: z.enum(["garden", "keepsake", "user"]),
    targetId: objectId,
  })
  .strict();
