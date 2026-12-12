import { z } from "zod";

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "El usuario debe tener al menos 3 caracteres")
    .max(25, "El usuario no puede superar 25 caracteres"),

  email: z
    .email("Correo electrónico no válido")
    .max(254)
    .toLowerCase(), // obligatorio, porque tu formulario lo pide

  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(72, "La contraseña no puede superar 72 caracteres"),

  acceptTerms: z.literal(true, {
    error: "Debes aceptar los términos y condiciones",
  }),
});


export const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Ingresa tu usuario o correo"),
  password: z.string().min(1, "Ingresa tu contraseña"),
});

export const usernameParamsSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "El usuario debe tener al menos 3 caracteres")
    .max(25, "El usuario no puede superar 25 caracteres"),
});

export const preferencesSchema = z
  .object({
    language: z.enum(["es", "en", "it"]).optional(),
    notificationsEnabled: z.boolean().optional(),
    soundsEnabled: z.boolean().optional(),
    ambienceEnabled: z.boolean().optional(),
  })
  .strict();

export const updateProfileSchema = z
  .object({
    username: z.string().trim().min(3).max(25).optional(),
    profileDescription: z.string().trim().max(160).optional(),
    avatarId: z.number().int().min(1).max(6).optional(),
    preferences: preferencesSchema.optional(),
  })
  .strict();

export const updatePreferencesSchema = preferencesSchema;

export const gainXpSchema = z
  .object({
    amount: z.number().int().min(1).max(1000).optional().default(10),
  })
  .strict();

export const changeEmailSchema = z.object({
  email: z.email("Correo electrónico no válido").max(254).toLowerCase(),
  currentPassword: z.string().min(1, "Ingresa tu contraseña actual"),
}).strict();

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Ingresa tu contraseña actual"),
  newPassword: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(72, "La contraseña no puede superar 72 caracteres"),
}).strict();