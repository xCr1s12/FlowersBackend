import { z } from "zod";

export const floristRegisterSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(25, "El nombre no puede superar 25 caracteres"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(72, "La contraseña no puede superar 72 caracteres"),
});

export const floristLoginSchema = z.object({
  name: z.string().trim().min(1, "Ingresa el nombre de la florería"),
  password: z.string().min(1, "Ingresa tu contraseña"),
});
