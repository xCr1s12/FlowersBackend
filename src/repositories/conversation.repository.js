import { Conversation } from "../models/conversation.model.js";
import { Types } from "mongoose";

export const conversationRepository = {
  findByParticipantKey(participantKey) {
    return Conversation.findOne({ participantKey }).lean();
  },

  findBetweenParticipants(userId, participantId) {
    return Conversation.find({
      participantIds: { $all: [userId, participantId] },
    })
      .select("_id")
      .lean();
  },

  listByParticipant(userId, { skip, limit }) {
    return Conversation.find({ participantIds: userId })
      .sort({ updatedAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit + 1)
      .lean();
  },

  async create(participantIds, participantKey) {
    const conversation = await Conversation.create({
      participantIds,
      participants: participantIds.map((userId) => ({
        userId,
        deletedBeforeTimestamp: null,
      })),
      participantKey,
    });
    return conversation.toJSON();
  },

  updateLastMessage(conversationId, { _id, senderId, text, createdAt }) {
    return Conversation.findOneAndUpdate(
      {
        _id: conversationId,
        $or: [
          { "lastMessage.sentAt": null },
          { "lastMessage.sentAt": { $lte: createdAt } },
        ],
      },
      {
        $set: {
          lastMessage: {
            messageId: _id,
            senderId,
            text,
            sentAt: createdAt,
            isDeleted: false,
          },
        },
      },
      { returnDocument: "after" },
    ).lean();
  },

  markLastMessageDeleted(message) {
    return Conversation.updateOne(
      {
        _id: message.conversationId,
        $or: [
          { "lastMessage.messageId": message._id },
          {
            "lastMessage.messageId": null,
            "lastMessage.senderId": message.senderId,
            "lastMessage.sentAt": message.createdAt,
            "lastMessage.text": message.text,
          },
        ],
      },
      {
        $set: {
          "lastMessage.messageId": message._id,
          "lastMessage.text": "Este mensaje fue eliminado",
          "lastMessage.isDeleted": true,
        },
      },
    );
  },

  findByIdForParticipant(id, userId) {
    return Conversation.findOne({
      _id: id,
      participantIds: userId,
    }).lean();
  },

  deleteByIds(ids) {
    return Conversation.deleteMany({ _id: { $in: ids } });
  },

  clearForParticipant(id, userId, deletedBeforeTimestamp) {
    const userObjectId = new Types.ObjectId(userId);
    const currentParticipants = { $ifNull: ["$participants", []] };
    const participants = {
      $cond: [
        { $gt: [{ $size: currentParticipants }, 0] },
        currentParticipants,
        {
          $map: {
            input: "$participantIds",
            as: "participantId",
            in: {
              userId: "$$participantId",
              deletedBeforeTimestamp: null,
            },
          },
        },
      ],
    };

    return Conversation.findOneAndUpdate(
      { _id: id, participantIds: userId },
      [
        {
          $set: {
            participants: {
              $map: {
                input: participants,
                as: "participant",
                in: {
                  $cond: [
                    { $eq: ["$$participant.userId", userObjectId] },
                    {
                      $mergeObjects: [
                        "$$participant",
                        { deletedBeforeTimestamp },
                      ],
                    },
                    "$$participant",
                  ],
                },
              },
            },
          },
        },
      ],
      { returnDocument: "after", updatePipeline: true },
    ).lean();
  },
};
