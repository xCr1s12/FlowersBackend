import { z } from "zod";


const objectId = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "ID inválido");

const slot = z
  .number({ invalid_type_error: "El slot debe ser un número" })
  .int("El slot debe ser un entero")
  .min(1, "El slot mínimo es 1")
  .max(8, "El slot máximo es 8");

const location = z.enum(["inventory", "home", "garden"]);

const message = z.string().trim().max(300, "Máximo 300 caracteres");


export const keepsakeIdParamsSchema = z.object({
  id: objectId,
});


export const createKeepsakeSchema = z.object({
  flowerId: objectId,
  message: message.default(""),
  senderDisplayName: z.string().trim().min(1).max(120).optional(),
});

export const createFloristKeepsakeSchema = z
  .object({
    flowerId: objectId,
    message: message.default(""),
    senderUsername: z.string().trim().min(3).max(25).optional(),
    senderDisplayName: z.string().trim().min(1).max(60).optional(),
  })
  .refine(
    ({ senderUsername, senderDisplayName }) =>
      senderUsername !== undefined || senderDisplayName !== undefined,
    { message: "Se requiere un username o nombre del remitente" },
  );


export const moveKeepsakeSchema = z.discriminatedUnion("location", [
  z.object({ location: z.literal("garden"), slot }),
  z.object({ location: z.literal("home") }),
  z.object({ location: z.literal("inventory") }),
]);


export const plantKeepsakeSchema = z.object({ slot });


export const setFavoriteSchema = z.object({
  favorite: z.boolean({ required_error: "favorite es requerido" }),
});

export const claimKeepsakeSchema = z.object({
  token: z.string().trim().min(1, "El código es requerido"),
});

export const listKeepsakesQuerySchema = z.object({
  location: location.optional(),
  favorite: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});