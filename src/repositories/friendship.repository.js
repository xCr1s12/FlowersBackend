import { Friendship } from "../models/friendship.model.js";
import { User } from "../models/user.model.js";
import mongoose from "mongoose";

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

  updateStatus(id, userId, status) {
    const filter = status === "accepted"
      ? { _id: id, recipientId: userId, status: "pending" }
      : {
          _id: id,
          status: { $in: ["pending", "accepted"] },
          $or: [{ requesterId: userId }, { recipientId: userId }],
        };

    return Friendship.findOneAndUpdate(
      filter,
      {
        $set: status === "blocked"
          ? { status, blockedBy: userId }
          : { status },
      },
      { returnDocument: "after", runValidators: true },
    ).lean();
  },

  cancelPendingRequest(id, userId) {
    return Friendship.findOneAndDelete({
      _id: id,
      requesterId: userId,
      status: "pending",
    }).lean();
  },

  deleteByIdForParticipantAtStatus(id, userId, status) {
    const filter = {
      _id: id,
      status,
      $or: [{ requesterId: userId }, { recipientId: userId }],
    };
    if (status === "blocked") filter.blockedBy = userId;
    return Friendship.findOneAndDelete(filter).lean();
  },

  listByParticipantAndStatus(userId, status, direction) {
    const participantField = direction === "sent" ? "requesterId" : "recipientId";
    return Friendship.find({ [participantField]: userId, status })
      .sort({ createdAt: -1, _id: -1 })
      .lean();
  },

  hasBlockedRelationshipBetween(userId, targetUserId) {
    return Friendship.exists({
      status: "blocked",
      $or: [
        { requesterId: userId, recipientId: targetUserId },
        { requesterId: targetUserId, recipientId: userId },
      ],
    });
  },

  countAcceptedFriends(userId) {
    return Friendship.countDocuments({
      status: "accepted",
      $or: [{ requesterId: userId }, { recipientId: userId }],
    });
  },

  listAcceptedFriends(userId, { skip, limit }) {
    const targetUserId = new mongoose.Types.ObjectId(userId);
    return Friendship.aggregate([
      {
        $match: {
          status: "accepted",
          $or: [
            { requesterId: targetUserId },
            { recipientId: targetUserId },
          ],
        },
      },
      { $sort: { createdAt: -1, _id: -1 } },
      { $skip: skip },
      { $limit: limit + 1 },
      {
        $set: {
          friendId: {
            $cond: [
              { $eq: ["$requesterId", targetUserId] },
              "$recipientId",
              "$requesterId",
            ],
          },
        },
      },
      {
        $lookup: {
          from: User.collection.name,
          localField: "friendId",
          foreignField: "_id",
          as: "friend",
        },
      },
      { $unwind: "$friend" },
      {
        $project: {
          _id: 0,
          friendshipId: { $toString: "$_id" },
          userId: { $toString: "$friend._id" },
          username: "$friend.username",
          avatarId: "$friend.avatarId",
        },
      },
    ]);
  },
};
