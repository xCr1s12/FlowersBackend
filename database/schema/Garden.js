import mongoose from "mongoose";

const { Schema, model } = mongoose;

// "1 / 12 FLORES" en la pantalla Jardín
export const GARDEN_CAPACITY = 12;

// Un documento = una casilla ocupada del jardín.
// Casilla vacía = no existe documento.
const GardenSchema = new Schema(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Número de casilla (1 a 12)
    slot: {
      type: Number,
      required: true,
      min: 1,
      max: GARDEN_CAPACITY,
      validate: {
        validator: Number.isInteger,
        message: "slot debe ser un número entero",
      },
    },

    // Obsequio plantado en esta casilla
    obsequioId: {
      type: Schema.Types.ObjectId,
      ref: "Obsequio",
      required: true,
    },

    plantedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Una sola flor por casilla de cada usuario
GardenSchema.index({ ownerId: 1, slot: 1 }, { unique: true });
// Un obsequio no puede estar plantado en dos casillas a la vez
GardenSchema.index({ obsequioId: 1 }, { unique: true });

GardenSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Garden = model("Garden", GardenSchema);
