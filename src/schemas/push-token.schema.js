import { Expo } from "expo-server-sdk";
import { z } from "zod";

const expoPushToken = z.string().refine(
  (token) => Expo.isExpoPushToken(token),
  "Token de Expo no válido",
);

export const registerPushTokenSchema = z
  .object({
    token: expoPushToken,
    platform: z.enum(["android", "ios", "web"]),
    projectId: z.string().trim().min(1).max(128).nullable().optional(),
  })
  .strict();

export const deletePushTokenSchema = z
  .object({
    token: expoPushToken,
  })
  .strict();
