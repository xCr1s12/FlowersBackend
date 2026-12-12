import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "ID inválido");

const notificationFields = {
  type: z.enum([
    "new_message",
    "friend_request",
    "new_like",
    "system_announcement",
    "garden_activity",
  ]),
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(2000),
  metadata: z.record(z.string(), z.unknown()).default({}),
  expiresAt: z
    .iso.datetime({ offset: true })
    .transform((value) => new Date(value))
    .nullable()
    .optional(),
};

export const createNotificationSchema = z.discriminatedUnion("scope", [
  z
    .object({
      scope: z.literal("user"),
      recipientId: objectId,
      ...notificationFields,
    })
    .strict(),
  z
    .object({
      scope: z.literal("global"),
      recipientId: z.null().optional().transform(() => null),
      ...notificationFields,
    })
    .strict(),
]);

export const createGlobalPushNotificationSchema = z
  .object({
    scope: z.literal("global"),
    recipientId: z.null().optional().transform(() => null),
    ...notificationFields,
  })
  .strict();

export const notificationListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();

export const notificationIdParamsSchema = z.object({
  id: objectId,
});
