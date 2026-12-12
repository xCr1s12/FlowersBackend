import mongoose from "mongoose";

const { Schema, model } = mongoose;

const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

const flowerSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    nameLower: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    accentColor: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      match: [/^#[0-9A-F]{6}$/, "Color hexadecimal no válido (ej. #F4B99A)"],
    },
    imagePath: {
      type: String,
      trim: true,
      default: null,
    },
    spritePath: {
      type: String,
      trim: true,
      default: null,
    },
    growthSpritePath: {
      type: String,
      trim: true,
      default: null,
    },
    imageUrl: {
      type: String,
      trim: true,
      default: null,
      validate: {
        validator: isValidHttpUrl,
        message: "imageUrl debe ser una URL http o https válida",
      },
    },
    spriteUrl: {
      type: String,
      trim: true,
      default: null,
      validate: {
        validator: isValidHttpUrl,
        message: "spriteUrl debe ser una URL http o https válida",
      },
    },
    growthSpriteUrl: {
      type: String,
      trim: true,
      default: null,
      validate: {
        validator: isValidHttpUrl,
        message: "growthSpriteUrl debe ser una URL http o https válida",
      },
    },
    assetVersion: {
      type: Number,
      min: 1,
      default: 1,
    },
    imageResizeMode: {
      type: String,
      enum: ["cover", "contain", "stretch", "center", "repeat"],
      default: "contain",
    },
    active: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

flowerSchema.pre("validate", function () {
  if (this.slug) {
    this.slug = this.slug.trim().toLowerCase();
  }
  if (this.name) {
    this.nameLower = this.name.trim().toLowerCase();
  }
});

// Garantiza que exista al menos una fuente para la imagen estática y una para el sprite
flowerSchema.path("imageUrl").validate(function (value) {
  return Boolean(this.imagePath || value);
}, "Debe existir imagePath o imageUrl");

flowerSchema.path("spriteUrl").validate(function (value) {
  return Boolean(this.spritePath || value);
}, "Debe existir spritePath o spriteUrl");

flowerSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Flower = model("Flower", flowerSchema);