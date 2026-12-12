import { PushToken } from "../models/push-token.model.js";

export const pushTokenRepository = {
  upsert(data) {
    const { token, ...fields } = data;
    return PushToken.findOneAndUpdate(
      { token },
      { $set: fields, $setOnInsert: { token } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean();
  },

  findByUserId(userId) {
    return PushToken.find({ userId }).lean();
  },

  findForNotificationsEnabledUsers() {
    return PushToken.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      { $match: { "user.preferences.notificationsEnabled": { $ne: false } } },
      { $project: { _id: 0, token: 1 } },
    ]);
  },

  deleteByUserAndToken(userId, token) {
    return PushToken.deleteOne({ userId, token });
  },

  deleteByToken(token) {
    return PushToken.deleteOne({ token });
  },
};
