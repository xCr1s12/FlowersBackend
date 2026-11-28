import mongoose from "mongoose";

const { Schema, model } = mongoose;

export const OBSEQUIO_LOCATIONS = ["inventory", "home", "garden"];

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
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    flower: { type: EmbeddedFlowerSchema, required: true },

    message: { type: String, trim: true, maxlength: 120, default: "" },

    sender: {
      uid: { type: Schema.Types.ObjectId, ref: "User", default: null },
      name: { type: String, trim: true, required: true },
      avatarId: { type: String, default: "avatar-1" },
    },

    receivedAt: { type: Date, default: Date.now },

    isFavorite: { type: Boolean, default: false },

    location: {
      type: String,
      enum: OBSEQUIO_LOCATIONS,
      default: "inventory",
    },
  },
  { timestamps: true }
);

ObsequioSchema.index({ ownerId: 1, receivedAt: -1 });
ObsequioSchema.index({ ownerId: 1, isFavorite: 1, receivedAt: -1 });
ObsequioSchema.index({ ownerId: 1, location: 1 });

ObsequioSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Obsequio = model("Obsequio", ObsequioSchema);
