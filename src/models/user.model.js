import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

const { Schema, model } = mongoose;

const userSchema = new Schema(
  {
    authUid: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      trim: true,
      default: () => randomUUID(),
    },
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 25,
    },
    usernameLower: {
      type: String,
      required: true,
      unique: true,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
      required: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Correo electrónico no válido"],
      default: null,
    },
    profileDescription: {
      type: String,
      trim: true,
      maxlength: 160,
      default: null,
    },
    avatarId: {
      type: Number,
      min: 1,
      max: 6,
      default: 1,
    },
    preferences: {
      language: {
        type: String,
        enum: ["es", "en", "it"],
        default: "es",
      },
      notificationsEnabled: { type: Boolean, default: true },
      soundsEnabled: { type: Boolean, default: true },
      ambienceEnabled: { type: Boolean, default: false },
    },
    progress: {
      xpTotal: {
        type: Number,
        min: 0,
        default: 0,
      },
      level: {
        type: Number,
        min: 1,
        default: 1,
      },
    },
    terms: {
      version: { type: String, required: true },
      acceptedAt: { type: Date, required: true },
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { email: { $type: "string" } } }
);

userSchema.pre("validate", function () {
  if (this.username) {
    this.usernameLower = this.username.trim().toLowerCase();
  }
});

userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    delete ret.passwordHash;
    return ret;
  },
});

export const User = model("User", userSchema);