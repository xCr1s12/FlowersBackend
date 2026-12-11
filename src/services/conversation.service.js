import { conversationRepository } from "../repositories/conversation.repository.js";
import { messageRepository } from "../repositories/message.repository.js";
import { UserRepository } from "../repositories/user.repository.js";
import {
  badRequest,
  notFound,
  unauthorized,
} from "../utils/errors.js";

function hideLastMessageBeforeCutoff(conversation, userId) {
  const participant = conversation.participants?.find(
    ({ userId: participantId }) => participantId.toString() === userId,
  );
  const cutoff = participant?.deletedBeforeTimestamp;
  const sentAt = conversation.lastMessage?.sentAt;

  if (!cutoff || !sentAt || new Date(sentAt) > new Date(cutoff)) {
    return conversation;
  }

  return {
    ...conversation,
    lastMessage: { senderId: null, text: "", sentAt: null },
  };
}

export async function createConversation(userId, { participantId }) {
  if (!userId) throw unauthorized();

  const normalizedUserId = userId.toString().toLowerCase();
  const normalizedParticipantId = participantId.toLowerCase();
  if (normalizedUserId === normalizedParticipantId) {
    throw badRequest("No puedes iniciar una conversación contigo mismo");
  }

  const participant = await UserRepository.findById(normalizedParticipantId);
  if (!participant) throw notFound("Usuario participante no encontrado");

  const participantIds = [normalizedUserId, normalizedParticipantId].sort();
  const participantKey = participantIds.join("_");
  const existingConversation =
    await conversationRepository.findByParticipantKey(participantKey);
  if (existingConversation) {
    return {
      conversation: hideLastMessageBeforeCutoff(existingConversation, normalizedUserId),
      created: false,
    };
  }

  try {
    const conversation = await conversationRepository.create(
      participantIds,
      participantKey,
    );
    return {
      conversation: hideLastMessageBeforeCutoff(conversation, normalizedUserId),
      created: true,
    };
  } catch (error) {
    if (error?.code !== 11000) throw error;

    const conversation =
      await conversationRepository.findByParticipantKey(participantKey);
    if (!conversation) throw error;

    return {
      conversation: hideLastMessageBeforeCutoff(conversation, normalizedUserId),
      created: false,
    };
  }
}

export async function clearConversationForParticipant(id, userId) {
  if (!userId) throw unauthorized();

  const conversation = await conversationRepository.clearForParticipant(
    id,
    userId,
    new Date(),
  );
  if (!conversation) {
    throw notFound("Conversación no encontrada");
  }
}

export async function listConversationMessages(id, userId) {
  if (!userId) throw unauthorized();

  const conversation = await conversationRepository.findByIdForParticipant(
    id,
    userId,
  );
  if (!conversation) throw notFound("Conversación no encontrada");

  const participant = conversation.participants?.find(
    ({ userId: participantId }) => participantId.toString() === userId,
  );

  return messageRepository.findByConversationAfter(
    id,
    participant?.deletedBeforeTimestamp ?? null,
  );
}
