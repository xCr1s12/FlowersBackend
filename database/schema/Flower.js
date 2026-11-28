import mongoose from "mongoose";

const { Schema, model } = mongoose;
const FlowerSchema = new Schema(
  {
    // identificador: "girasol", "rosa"
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    name: {
      es: { type: String, required: true, trim: true },
      en: { type: String, required: true, trim: true },
    },

    imageUrl: { type: String, required: true },

    badge: { type: String, default: "" },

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
