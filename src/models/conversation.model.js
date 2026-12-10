import mongoose from "mongoose";

const { Schema, model } = mongoose;

const lastMessageSchema = new Schema(
  {
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    text: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    sentAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false }
);

const conversationSchema = new Schema(
  {
    participantIds: {
      type: [{ type: Schema.Types.ObjectId, ref: "User" }],
      validate: {
        validator: function (value) {
          if (!Array.isArray(value) || value.length !== 2) return false;
          return !value[0].equals(value[1]);
        },
        message: "Una conversación debe tener exactamente 2 participantes distintos",
      },
      required: true,
    },
    participantKey: {
      type: String,
      required: true,
      immutable: true,
    },
    lastMessage: {
      type: lastMessageSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

conversationSchema.pre("validate", function () {
  if (!Array.isArray(this.participantIds) || this.participantIds.length !== 2) return;

  const ids = this.participantIds.map((id) => id.toString()).sort();
  this.participantKey = `${ids[0]}_${ids[1]}`;
});

conversationSchema.index({ participantKey: 1 }, { unique: true });
conversationSchema.index({ participantIds: 1, updatedAt: -1 });

conversationSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Conversation = model("Conversation", conversationSchema);
