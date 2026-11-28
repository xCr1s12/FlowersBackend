import mongoose from "mongoose";

const { Schema, model } = mongoose;

export const OBSEQUIO_LOCATIONS = ["inventory", "home", "garden"];

// Copia de los datos genéricos de la flor al momento de recibir el obsequio.
// Así el inventario se pinta sin hacer populate y no se rompe si el catálogo cambia.
const EmbeddedFlowerSchema = new Schema(
  {
    flowerId: { type: Schema.Types.ObjectId, ref: "Flower", required: true },
    slug: { type: String, required: true },
    name: {
      es: { type: String, required: true },
      en: { type: String, required: true },
    },
    imageUrl: { type: String, required: true },
    badge: { type: String, default: "" },
  },
  { _id: false }
);

const ObsequioSchema = new Schema(
  {
    // Quién tiene el obsequio ahora
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Flor genérica del catálogo (embebida)
    flower: { type: EmbeddedFlowerSchema, required: true },

    // Mensaje del reverso de la tarjeta
    message: { type: String, trim: true, maxlength: 120, default: "" },

    // Quién lo envió (copia al momento del regalo)
    sender: {
      uid: { type: Schema.Types.ObjectId, ref: "User", default: null },
      name: { type: String, trim: true, required: true },
      avatarId: { type: String, default: "avatar-1" },
    },

    // "Fecha de obtención"
    receivedAt: { type: Date, default: Date.now },

    // Insignia de favorito
    isFavorite: { type: Boolean, default: false },

    // Dónde está ahora. La casilla exacta del jardín vive en la colección Garden.
    location: {
      type: String,
      enum: OBSEQUIO_LOCATIONS,
      default: "inventory",
    },
  },
  { timestamps: true }
);

// Inventario "Todas" y "Recientes"
ObsequioSchema.index({ ownerId: 1, receivedAt: -1 });
// Inventario "Favoritos"
ObsequioSchema.index({ ownerId: 1, isFavorite: 1, receivedAt: -1 });
// Qué obsequios están en el inventario, hogar o jardín
ObsequioSchema.index({ ownerId: 1, location: 1 });

ObsequioSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Obsequio = model("Obsequio", ObsequioSchema);
