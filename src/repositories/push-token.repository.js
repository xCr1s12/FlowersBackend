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

  deleteByUserAndToken(userId, token) {
    return PushToken.deleteOne({ userId, token });
  },

  deleteByToken(token) {
    return PushToken.deleteOne({ token });
  },
};
