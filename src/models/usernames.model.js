import mongoose from "mongoose";

const { Schema, model } = mongoose;

const usernameSchema = new Schema(
  {
    _id: {
      type: String,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 25,
    },
    uid: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    _id: false,
  }
);

usernameSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Username = model("Username", usernameSchema);