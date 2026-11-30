import mongoose from "mongoose";

const { Schema, model } = mongoose;

const UserSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
    },
    usernameLower: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Correo electrónico no válido"],
    },
    emailVerified: { type: Boolean, default: false },

    passwordHash: { type: String, required: true, select: false },

    displayName: { type: String, trim: true, maxlength: 16, default: "" },
    bio: { type: String, trim: true, maxlength: 60, default: "" },
    avatarId: { type: String, default: "avatar-1" },

    level: { type: Number, default: 1, min: 1 },
    xp: { type: Number, default: 0, min: 0 },

    homeObsequioId: {
      type: Schema.Types.ObjectId,
      ref: "Obsequio",
      default: null,
    },

    stats: {
      memories: { type: Number, default: 0, min: 0 },
      inGarden: { type: Number, default: 0, min: 0 },
    },

    settings: {
      notifications: { type: Boolean, default: true },
      sounds: { type: Boolean, default: true },
      ambientMusic: { type: Boolean, default: false },
      language: { type: String, enum: ["es", "en"], default: "es" },
    },

    terms: {
      version: { type: String, required: true },
      acceptedAt: { type: Date, required: true },
    },

    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true } 
);

UserSchema.pre("validate", function () {
  if (this.username) this.usernameLower = this.username.toLowerCase();
});

UserSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

export const User = model("User", UserSchema);
