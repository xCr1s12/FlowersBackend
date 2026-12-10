import { Like } from "../models/like.model.js";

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
};