import { Message } from "../models/message.model.js";

export const messageRepository = {
  findByConversationAfter(conversationId, deletedBeforeTimestamp) {
    const filter = { conversationId };
    if (deletedBeforeTimestamp) {
      filter.createdAt = { $gt: deletedBeforeTimestamp };
    }

    return Message.find(filter).sort({ createdAt: 1, _id: 1 }).lean();
  },
};
