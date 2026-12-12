import mongoose from "mongoose";

const { Schema, model } = mongoose;

const friendshipSchema = new Schema(
  {
    requesterId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    recipientId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    pairKey: {
      type: String,
      required: true,
      immutable: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "blocked"],
      default: "pending",
      required: true,
      index: true,
    },
    blockedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

friendshipSchema.pre("validate", function () {
  if (!this.requesterId || !this.recipientId) return;

  const ids = [this.requesterId.toString(), this.recipientId.toString()].sort();
  this.pairKey = `${ids[0]}_${ids[1]}`;
});

friendshipSchema.path("recipientId").validate(function (value) {
  return !value || !this.requesterId || !value.equals(this.requesterId);
}, "No puedes enviarte una solicitud de amistad a ti mismo");

friendshipSchema.index({ pairKey: 1 }, { unique: true });
friendshipSchema.index({ recipientId: 1, status: 1, createdAt: -1 });
friendshipSchema.index({ requesterId: 1, status: 1, createdAt: -1 });

friendshipSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Friendship = model("Friendship", friendshipSchema);
