import mongoose from "mongoose";

const { Schema, model } = mongoose;

const senderSchema = new Schema(
  {
    uid: {
      type: String,
      default: null,
      trim: true,
    },
    displayName: {
      type: String,
      trim: true,
      maxlength: 60,
      default: null,
    },
    avatarId: {
      type: Number,
      min: 1,
      max: 6,
      default: 1,
    },
    avatarPath: {
      type: String,
      trim: true,
      default: null,
      validate: {
        validator: function (value) {
          if (!this.uid && value) return false;
          return true;
        },
        message: "Un remitente sin cuenta no puede tener avatarPath",
      },
    },
  },
  { _id: false }
);

const placementSchema = new Schema(
  {
    slot: {
      type: Number,
      min: 1,
      max: 8,
      default: null,
    },
    placedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const keepsakeSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    flowerId: {
      type: Schema.Types.ObjectId,
      ref: "Flower",
      required: true,
      index: true,
    },
    titleSnapshot: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 50,
    },
    location: {
      type: String,
      enum: ["inventory", "home", "garden"],
      default: "inventory",
      index: true,
    },
    placement: {
      type: placementSchema,
      default: undefined,
      validate: {
        validator: function (value) {
          if (this.location === "inventory") {
            return value == null;
          }
          if (this.location === "garden") {
            return Boolean(
              value &&
                typeof value.slot === "number" &&
                value.slot >= 1 &&
                value.slot <= 8
            );
          }
          if (this.location === "home") {
            return Boolean(
              value && (value.slot === null || value.slot === undefined)
            );
          }
          return true;
        },
        message:
          "placement debe tener slot (1-8) en 'garden', slot nulo en 'home' y omitirse en 'inventory'",
      },
    },
    favorite: {
      type: Boolean,
      default: false,
    },
    growthStage: {
      type: Number,
      enum: [1, 2, 3, 4, 5, 6, 7, 8],
      default: 1,
    },
    receivedAt: {
      type: Date,
      default: null,
      index: true,
    },
    claimToken: {
      type: String,
      default: undefined,
    },
    claimExpiresAt: {
      type: Date,
      default: undefined,
    },
    message: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
    sender: {
      type: senderSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

keepsakeSchema.index({ userId: 1, location: 1, receivedAt: -1 });
keepsakeSchema.index({ userId: 1, favorite: 1, receivedAt: -1 });

keepsakeSchema.index(
  { userId: 1, "placement.slot": 1 },
  {
    unique: true,
    partialFilterExpression: { location: "garden" },
  }
);

keepsakeSchema.index(
  { userId: 1, location: 1 },
  {
    unique: true,
    partialFilterExpression: { location: "home" },
  }
);

keepsakeSchema.index(
  { claimToken: 1 },
  {
    unique: true,
    partialFilterExpression: { claimToken: { $type: "string" } },
  }
);

keepsakeSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Keepsake = model("Keepsake", keepsakeSchema);