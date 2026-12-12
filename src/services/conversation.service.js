import { conversationRepository } from "../repositories/conversation.repository.js";
import { messageRepository } from "../repositories/message.repository.js";
import { UserRepository } from "../repositories/user.repository.js";
import {
  badRequest,
  notFound,
  unauthorized,
} from "../utils/errors.js";

async function prepareConversationPreview(conversation, userId) {
  const participant = conversation.participants?.find(
    ({ userId: participantId }) => participantId.toString() === userId,
  );
  const cutoff = participant?.deletedBeforeTimestamp;
  const lastMessage = conversation.lastMessage;
  const sentAt = lastMessage?.sentAt;

  if (cutoff && sentAt && new Date(sentAt) <= new Date(cutoff)) {
    return {
      ...conversation,
      lastMessage: { messageId: null, senderId: null, text: "", sentAt: null },
    };
  }

  if (lastMessage?.isDeleted) {
    return {
      ...conversation,
      lastMessage: { ...lastMessage, text: "Este mensaje fue eliminado" },
    };
  }

  if (lastMessage?.messageId || lastMessage?.sentAt) {
    const message = lastMessage.messageId
      ? await messageRepository.findById(lastMessage.messageId)
      : await messageRepository.findByPreview(conversation._id, lastMessage);
    if (message?.isDeleted) {
      return {
        ...conversation,
        lastMessage: { ...lastMessage, text: "Este mensaje fue eliminado" },
      };
    }

    if (message?.deletedFor?.some((id) => id.toString() === userId)) {
      return {
        ...conversation,
        lastMessage: { messageId: null, senderId: null, text: "", sentAt: null },
      };
    }
  }

  return {
    ...conversation,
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
      conversation: await prepareConversationPreview(existingConversation, normalizedUserId),
      created: false,
    };
  }

  try {
    const conversation = await conversationRepository.create(
      participantIds,
      participantKey,
    );
    return {
      conversation: await prepareConversationPreview(conversation, normalizedUserId),
      created: true,
    };
  } catch (error) {
    if (error?.code !== 11000) throw error;

    const conversation =
      await conversationRepository.findByParticipantKey(participantKey);
    if (!conversation) throw error;

    return {
      conversation: await prepareConversationPreview(conversation, normalizedUserId),
      created: false,
    };
  }
}

export async function listConversations(userId, { page, limit }) {
  if (!userId) throw unauthorized();

  const conversations = await conversationRepository.listByParticipant(
    userId,
    {
      skip: (page - 1) * limit,
      limit,
    },
  );
  const hasMore = conversations.length > limit;

  return {
    conversations: await Promise.all(
      conversations
        .slice(0, limit)
        .map((conversation) => prepareConversationPreview(conversation, userId)),
    ),
    page,
    limit,
    hasMore,
  };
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

export async function deleteConversationsBetweenParticipants(userId, participantId) {
  const conversations = await conversationRepository.findBetweenParticipants(
    userId,
    participantId,
  );
  const conversationIds = conversations.map(({ _id }) => _id);
  if (conversationIds.length === 0) return;

  await messageRepository.deleteByConversationIds(conversationIds);
  await conversationRepository.deleteByIds(conversationIds);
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

  const messages = await messageRepository.findByConversationAfter(
    id,
    participant?.deletedBeforeTimestamp ?? null,
    userId,
  );
  return messages.map((message) => {
    const visibleMessage = { ...message };
    delete visibleMessage.deletedFor;
    if (visibleMessage.isDeleted) {
      visibleMessage.text = "Este mensaje fue eliminado";
    }
    return visibleMessage;
  });
}
