import { Like } from "../models/like.model.js";
import { User } from "../models/user.model.js";
import mongoose from "mongoose";

function userLikeCountsPipeline() {
  return [
    { $match: { targetType: "user" } },
    {
      $group: {
        _id: "$targetId",
        count: { $sum: 1 },
      },
    },
  ];
}

function userDetailsStages() {
  return [
    {
      $lookup: {
        from: User.collection.name,
        localField: "_id",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: "$user" },
  ];
}

export const likeRepository = {
  async create(data) {
    const like = await Like.create(data);
    return like.toJSON();
  },

  async deleteById(id, userId) {
    return Like.findOneAndDelete({
      _id: id,
      userId,
    }).lean();
  },

  async deleteUserLike(targetId, userId) {
    return Like.findOneAndDelete({
      targetType: "user",
      targetId,
      userId,
    }).lean();
  },

  async countLikes(targetType = "user", targetId) {
    return Like.countDocuments({ targetType, targetId });
  },

  async getUserLikeStatus(targetId, userId) {
    const target = { targetType: "user", targetId };
    const [count, like] = await Promise.all([
      Like.countDocuments(target),
      Like.findOne({ ...target, userId }).select("_id").lean(),
    ]);

    return {
      count,
      likeId: like?._id.toString() ?? null,
    };
  },

  async getUserRanking(limit) {
    const pipeline = [
      ...userLikeCountsPipeline(),
      { $sort: { count: -1, _id: 1 } },
      ...userDetailsStages(),
      {
        $project: {
          _id: 0,
          userId: { $toString: "$_id" },
          username: "$user.username",
          count: 1,
        },
      },
    ];

    if (limit !== undefined) pipeline.push({ $limit: limit });

    return Like.aggregate(pipeline);
  },

  async getUserRankingPosition(userId, userLikeCount) {
    const targetId = new mongoose.Types.ObjectId(userId);
    const [result] = await Like.aggregate([
      ...userLikeCountsPipeline(),
      {
        $match: {
          $or: [
            { count: { $gt: userLikeCount } },
            { count: userLikeCount, _id: { $lt: targetId } },
          ],
        },
      },
      { $count: "usersAhead" },
    ]);

    return (result?.usersAhead ?? 0) + 1;
  },
};