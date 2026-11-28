import mongoose from "mongoose";

const { Schema, model } = mongoose;

export const GARDEN_CAPACITY = 12;

const GardenSchema = new Schema(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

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

    obsequioId: {
      type: Schema.Types.ObjectId,
      ref: "Obsequio",
      required: true,
    },

    plantedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

GardenSchema.index({ ownerId: 1, slot: 1 }, { unique: true });
GardenSchema.index({ obsequioId: 1 }, { unique: true });

GardenSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Garden = model("Garden", GardenSchema);
