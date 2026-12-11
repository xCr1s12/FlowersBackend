import { Friendship } from "../models/friendship.model.js";

export const friendshipRepository = {
  async create(data) {
    const friendship = await Friendship.create(data);
    return friendship.toJSON();
  },

  findByIdForParticipant(id, userId) {
    return Friendship.findOne({
      _id: id,
      $or: [{ requesterId: userId }, { recipientId: userId }],
    }).lean();
  },

  deleteByIdForParticipant(id, userId) {
    return Friendship.findOneAndDelete({
      _id: id,
      $or: [{ requesterId: userId }, { recipientId: userId }],
    }).lean();
  },

  updateStatus(id, userId, status) {
    const filter = status === "accepted"
      ? { _id: id, recipientId: userId, status: "pending" }
      : {
          _id: id,
          status: { $ne: "blocked" },
          $or: [{ requesterId: userId }, { recipientId: userId }],
        };

    return Friendship.findOneAndUpdate(
      filter,
      { $set: { status } },
      { new: true, runValidators: true },
    ).lean();
  },
};
