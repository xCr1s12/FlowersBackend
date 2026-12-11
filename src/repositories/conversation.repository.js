import { Conversation } from "../models/conversation.model.js";
import { Types } from "mongoose";

export const conversationRepository = {
  findByParticipantKey(participantKey) {
    return Conversation.findOne({ participantKey }).lean();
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

  findByIdForParticipant(id, userId) {
    return Conversation.findOne({
      _id: id,
      participantIds: userId,
    }).lean();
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
