import mongoose from "mongoose";

const { Schema, model } = mongoose;

const pushTokenSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    token: {
      type: String,
      required: true,
      trim: true,
    },
    platform: {
      type: String,
      enum: ["android", "ios", "web"],
      required: true,
    },
    projectId: {
      type: String,
      maxlength: 128,
      default: null,
    },
  },
  { timestamps: true, collection: "pushTokens" },
);

pushTokenSchema.index({ token: 1 }, { unique: true });
pushTokenSchema.index({ userId: 1 });

export const PushToken = model("PushToken", pushTokenSchema);
