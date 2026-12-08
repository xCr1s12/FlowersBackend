import mongoose from "mongoose";

const { Schema, model } = mongoose;

const userSchema = new Schema(
  {
    authUid: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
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
      index: true,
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
      notificationsEnabled: {
        type: Boolean,
        default: true,
      },
      soundsEnabled: {
        type: Boolean,
        default: true,
      },
      ambienceEnabled: {
        type: Boolean,
        default: false,
      },
    },
    progress: {
      xpTotal: {
        type: Number,
        min: 0,
        default: 0,
      },
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre("validate", function () {
  if (this.username) {
    this.usernameLower = this.username.trim().toLowerCase();
  }
});

userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const User = model("User", userSchema);