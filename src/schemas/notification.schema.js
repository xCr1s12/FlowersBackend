import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "ID inválido");

const notificationFields = {
  type: z.enum(["new_message", "system_announcement", "garden_activity"]),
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
