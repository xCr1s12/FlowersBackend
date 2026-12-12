import mongoose from "mongoose";

const { Schema, model } = mongoose;

const notificationSchema = new Schema(
  {
    scope: {
      type: String,
      enum: ["user", "global"],
      required: true,
      default: "user",
    },
    recipientId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      required() {
        return this.scope === "user";
      },
      validate: {
        validator(value) {
          return this.scope !== "global" || value === null;
        },
        message: "Global notifications cannot have a recipient",
      },
    },
    type: {
      type: String,
      enum: [
        "new_message",
        "friend_request",
        "new_like",
        "system_announcement",
        "garden_activity",
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    body: {
      type: String,
      required: true,
      trim: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: () => ({}),
    },
    readAt: {
      type: Date,
      default: null,
    },
    readBy: {
      type: [{ type: Schema.Types.ObjectId, ref: "User" }],
      default: [],
    },
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    minimize: false,
  }
);

notificationSchema.index({ scope: 1, recipientId: 1, createdAt: -1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
notificationSchema.index({ "metadata.friendshipId": 1 });

notificationSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Notification = model("Notification", notificationSchema);
