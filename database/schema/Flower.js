import mongoose from "mongoose";

const { Schema, model } = mongoose;

// Catálogo de flores: datos genéricos, iguales para todos los usuarios.
// Ejemplos: girasol, rosa, tulipan, orquidea, lirio.
// Una persona NO es dueña de una flor; recibe obsequios que contienen una flor del catálogo.
const FlowerSchema = new Schema(
  {
    // Identificador legible y único: "girasol", "rosa", ...
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    // Nombre por idioma (GIRASOL / SUNFLOWER)
    name: {
      es: { type: String, required: true, trim: true },
      en: { type: String, required: true, trim: true },
    },

    // Imagen de la flor (tarjeta, hogar y jardín)
    imageUrl: { type: String, required: true },

    // Insignia de tipo que aparece en la esquina de la tarjeta
    badge: { type: String, default: "" },

    // Orden de aparición y activación en el catálogo
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

FlowerSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Flower = model("Flower", FlowerSchema);
