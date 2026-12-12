import { Message } from "../models/message.model.js";

export const messageRepository = {
  create(data) {
    return Message.create(data).then((message) => message.toJSON());
  },

  findById(id) {
    return Message.findById(id).lean();
  },

  deleteByConversationIds(conversationIds) {
    return Message.deleteMany({ conversationId: { $in: conversationIds } });
  },

  findByConversationAfter(conversationId, deletedBeforeTimestamp, userId) {
    const filter = {
      conversationId,
      deletedFor: { $nin: [userId] },
    };
    if (deletedBeforeTimestamp) {
      filter.createdAt = { $gt: deletedBeforeTimestamp };
    }

    return Message.find(filter).sort({ createdAt: 1, _id: 1 }).lean();
  },

  findByPreview(conversationId, lastMessage) {
    return Message.findOne({
      conversationId,
      senderId: lastMessage.senderId,
      createdAt: lastMessage.sentAt,
      text: lastMessage.text,
    }).lean();
  },

  async deleteForParticipant(id, userId) {
    const result = await Message.updateOne(
      { _id: id, isDeleted: { $ne: true } },
      { $addToSet: { deletedFor: userId } },
    );
    return result.modifiedCount > 0;
  },

  markDeletedForEveryone(id, conversationId, userId, deletedAt) {
    return Message.findOneAndUpdate(
      {
        _id: id,
        conversationId,
        senderId: userId,
        isDeleted: { $ne: true },
      },
      {
        $set: {
          isDeleted: true,
          deletedAt,
          deletedBy: userId,
        },
      },
      { returnDocument: "after" },
    ).lean();
  },

};
