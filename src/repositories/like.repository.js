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

  async countLikes(targetType = "user", targetId) {
    return Like.countDocuments({ targetType, targetId });
  },
};