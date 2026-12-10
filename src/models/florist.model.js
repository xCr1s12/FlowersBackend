import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

const { Schema, model } = mongoose;

const floristSchema = new Schema(
  {
    authUid: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      trim: true,
      default: () => randomUUID(),
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 25,
    },
    nameLower: {
      type: String,
      required: true,
      unique: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    permissions: {
      type: String,
      enum: ["low", "mid", "high"],
      default: "low",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

floristSchema.pre("validate", function () {
  if (this.name) {
    this.nameLower = this.name.trim().toLowerCase();
  }
});

floristSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    delete ret.passwordHash;
    return ret;
  },
});

export const Florist = model("Florist", floristSchema);