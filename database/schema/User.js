import mongoose from "mongoose";

const { Schema, model } = mongoose;

const UserSchema = new Schema(
  {
    // Nombre de usuario (el que se ve en el login y en el registro)
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
    },
    // Copia en minúsculas para garantizar unicidad sin importar mayúsculas
    usernameLower: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    // Correo: se guarda siempre en minúsculas y es único
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Correo electrónico no válido"],
    },
    // Pasa a true cuando el usuario confirma el enlace enviado al correo
    emailVerified: { type: Boolean, default: false },

    // Nunca se devuelve en consultas, salvo con .select("+passwordHash")
    passwordHash: { type: String, required: true, select: false },

    // Perfil
    displayName: { type: String, trim: true, maxlength: 16, default: "" },
    bio: { type: String, trim: true, maxlength: 60, default: "" },
    avatarId: { type: String, default: "avatar-1" },

    // Progreso
    level: { type: Number, default: 1, min: 1 },
    xp: { type: Number, default: 0, min: 0 },

    // Obsequio puesto en el Hogar (null = mesa vacía)
    homeObsequioId: {
      type: Schema.Types.ObjectId,
      ref: "Obsequio",
      default: null,
    },

    // Contadores desnormalizados (Recuerdos / En jardín)
    stats: {
      memories: { type: Number, default: 0, min: 0 },
      inGarden: { type: Number, default: 0, min: 0 },
    },

    // Perfil > Ajustes
    settings: {
      notifications: { type: Boolean, default: true },
      sounds: { type: Boolean, default: true },
      ambientMusic: { type: Boolean, default: false },
      language: { type: String, enum: ["es", "en"], default: "es" },
    },

    // Aceptación de Términos y Política de privacidad
    terms: {
      version: { type: String, required: true },
      acceptedAt: { type: Date, required: true },
    },

    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true } // createdAt y updatedAt automáticos
);

// Mantiene usernameLower sincronizado con username
UserSchema.pre("validate", function (next) {
  if (this.username) this.usernameLower = this.username.toLowerCase();
  next();
});

// Nunca exponer el hash al convertir a JSON
UserSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

export const User = model("User", UserSchema);
