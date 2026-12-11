import { conversationRepository } from "../repositories/conversation.repository.js";
import { messageRepository } from "../repositories/message.repository.js";
import {
  conflict,
  forbidden,
  notFound,
  unauthorized,
} from "../utils/errors.js";

function toMessageResponse(message) {
  const visibleMessage = { ...message };
  delete visibleMessage.deletedFor;
  return {
    ...visibleMessage,
    text: message.isDeleted ? "Este mensaje fue eliminado" : message.text,
  };
}

export async function createMessage(userId, { conversationId, text }) {
  if (!userId) throw unauthorized();

  const conversation = await conversationRepository.findByIdForParticipant(
    conversationId,
    userId,
  );
  if (!conversation) throw notFound("Conversación no encontrada");

  const message = await messageRepository.create({
    conversationId,
    senderId: userId,
    text,
    readBy: [userId],
  });
  await conversationRepository.updateLastMessage(conversationId, message);

  return toMessageResponse(message);
}

export async function deleteMessage(userId, id, { scope }) {
  if (!userId) throw unauthorized();

  const message = await messageRepository.findById(id);
  if (!message) throw notFound("Mensaje no encontrado");

  const conversation = await conversationRepository.findByIdForParticipant(
    message.conversationId,
    userId,
  );
  if (!conversation) throw notFound("Mensaje no encontrado");

  if (scope === "me") {
    if (message.isDeleted) {
      return toMessageResponse(message);
    }

    const hidden = await messageRepository.deleteForParticipant(id, userId);
    if (!hidden) {
      const latestMessage = await messageRepository.findById(id);
      if (!latestMessage) throw notFound("Mensaje no encontrado");
      if (latestMessage.isDeleted) return toMessageResponse(latestMessage);

      const alreadyHidden = latestMessage.deletedFor?.some(
        (participantId) => participantId.toString() === userId,
      );
      if (!alreadyHidden) throw conflict("El mensaje cambió; vuelve a intentarlo");
    }
    return { id: message._id, deleted: true, scope: "me" };
  }

  if (message.senderId.toString() !== userId) {
    throw forbidden("Solo quien envió el mensaje puede anularlo para todos");
  }

  if (message.isDeleted) {
    return toMessageResponse(message);
  }

  const deletedAt = new Date();
  const deletedMessage = await messageRepository.markDeletedForEveryone(
    id,
    message.conversationId,
    userId,
    deletedAt,
  );
  if (!deletedMessage) {
    const latestMessage = await messageRepository.findById(id);
    if (!latestMessage?.isDeleted) {
      throw conflict("El mensaje cambió; vuelve a intentarlo");
    }
    return toMessageResponse(latestMessage);
  }

  await conversationRepository.markLastMessageDeleted(deletedMessage);
  return toMessageResponse(deletedMessage);
}
