import { z } from "zod";

const assetPathSchema = z.string().trim().min(1).nullable().optional();

const assetUrlSchema = z
  .url()
  .refine((value) => ["http:", "https:"].includes(new URL(value).protocol))
  .nullable()
  .optional();

export const createFlowerSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .min(1, "El slug es requerido")
      .max(50, "El slug no puede superar 50 caracteres")
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/i, "Slug inválido")
      .transform((value) => value.toLowerCase()),
    name: z
      .string()
      .trim()
      .min(2, "El nombre debe tener al menos 2 caracteres")
      .max(50, "El nombre no puede superar 50 caracteres"),
    accentColor: z
      .string()
      .trim()
      .regex(/^#[0-9a-fA-F]{6}$/, "Color hexadecimal no válido (ej. #F4B99A)")
      .transform((value) => value.toUpperCase()),
    imagePath: assetPathSchema,
    spritePath: assetPathSchema,
    growthSpritePath: assetPathSchema,
    imageUrl: assetUrlSchema,
    spriteUrl: assetUrlSchema,
    growthSpriteUrl: assetUrlSchema,
    assetVersion: z.number().int().min(1).default(1),
    imageResizeMode: z
      .enum(["cover", "contain", "stretch", "center", "repeat"])
      .default("contain"),
    active: z.boolean().default(true),
  })
  .strict()
  .refine(
    ({ imagePath, imageUrl }) => Boolean(imagePath || imageUrl),
    { message: "Debe existir imagePath o imageUrl", path: ["imagePath"] },
  )
  .refine(
    ({ spritePath, spriteUrl }) => Boolean(spritePath || spriteUrl),
    { message: "Debe existir spritePath o spriteUrl", path: ["spritePath"] },
  );

export const flowerSlugParamsSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, "El slug es requerido")
    .max(50, "El slug no puede superar 50 caracteres")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug inválido"),
});
