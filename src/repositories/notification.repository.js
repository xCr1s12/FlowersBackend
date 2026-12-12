import { Notification } from "../models/notification.model.js";

export const notificationRepository = {
  create(data) {
    return Notification.create(data).then((notification) => notification.toJSON());
  },

  deleteByFriendshipId(friendshipId) {
    return Notification.deleteMany({
      type: "friend_request",
      "metadata.friendshipId": friendshipId,
    });
  },

  listVisibleToUser(userId, { skip, limit, now }) {
    return Notification.find({
      $and: [
        {
          $or: [
            { scope: "user", recipientId: userId },
            { scope: "global" },
          ],
        },
        {
          $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
        },
      ],
    })
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit + 1)
      .lean();
  },

  async markRead(id, userId, readAt) {
    const visibleFilter = {
      _id: id,
      $or: [{ expiresAt: null }, { expiresAt: { $gt: readAt } }],
    };
    const personalFilter = {
      ...visibleFilter,
      scope: "user",
      recipientId: userId,
    };

    const updatedPersonal = await Notification.findOneAndUpdate(
      { ...personalFilter, readAt: null },
      { $set: { readAt } },
      { returnDocument: "after" },
    ).lean();
    if (updatedPersonal) return updatedPersonal;

    const existingPersonal = await Notification.findOne(personalFilter).lean();
    if (existingPersonal) return existingPersonal;

    return Notification.findOneAndUpdate(
      { ...visibleFilter, scope: "global" },
      { $addToSet: { readBy: userId } },
      { returnDocument: "after" },
    ).lean();
  },

  async markAllRead(userId, readAt) {
    const visibleFilter = {
      $or: [{ expiresAt: null }, { expiresAt: { $gt: readAt } }],
    };
    const [personalResult, globalResult] = await Promise.all([
      Notification.updateMany(
        {
          ...visibleFilter,
          scope: "user",
          recipientId: userId,
          readAt: null,
        },
        { $set: { readAt } },
      ),
      Notification.updateMany(
        { ...visibleFilter, scope: "global" },
        { $addToSet: { readBy: userId } },
      ),
    ]);

    return personalResult.modifiedCount + globalResult.modifiedCount;
  },
};
