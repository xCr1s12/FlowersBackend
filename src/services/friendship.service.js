import { friendshipRepository } from "../repositories/friendship.repository.js";
import { deleteConversationsBetweenParticipants } from "./conversation.service.js";
import { UserRepository } from "../repositories/user.repository.js";
import {
  createNotification,
  deleteFriendshipRequestNotification,
} from "./notification.service.js";
import {
  badRequest,
  conflict,
  forbidden,
  notFound,
  unauthorized,
} from "../utils/errors.js";

export async function createFriendship(
  userId,
  { recipientId },
  { logger } = {},
) {
  if (!userId) throw unauthorized();
  if (userId === recipientId) {
    throw badRequest("No puedes enviarte una solicitud de amistad a ti mismo");
  }

  const recipient = await UserRepository.findById(recipientId);
  if (!recipient) throw notFound("Usuario destinatario no encontrado");

  let friendship;
  try {
    friendship = await friendshipRepository.create({
      requesterId: userId,
      recipientId,
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw conflict("Ya existe una relación de amistad entre estos usuarios");
    }
    throw error;
  }

  await createNotification(
    {
      scope: "user",
      recipientId,
      type: "friend_request",
      title: "Nueva solicitud de amistad",
      body: "Recibiste una solicitud de amistad.",
      metadata: {
        friendshipId: friendship._id.toString(),
        requesterId: userId,
      },
    },
    { logger },
  );
  return friendship;
}

export async function updateFriendshipStatus(id, userId, status, { logger } = {}) {
  if (!userId) throw unauthorized();

  const friendship = await friendshipRepository.findByIdForParticipant(id, userId);
  if (!friendship) throw notFound("Solicitud de amistad no encontrada");

  if (
    status === "accepted" &&
    friendship.recipientId.toString() !== userId
  ) {
    throw forbidden("Solo el destinatario puede aceptar la solicitud");
  }

  const updatedFriendship = await friendshipRepository.updateStatus(
    id,
    userId,
    status,
  );
  if (!updatedFriendship) {
    throw conflict("La solicitud de amistad cambió; vuelve a intentarlo");
  }

  await deleteFriendshipRequestNotification(
    updatedFriendship._id.toString(),
    { logger },
  );
  return updatedFriendship;
}

export async function deleteFriendship(id, userId, { logger } = {}) {
  if (!userId) throw unauthorized();

  const friendship = await friendshipRepository.findByIdForParticipant(id, userId);
  if (!friendship) throw notFound("Relación de amistad no encontrada");

  if (
    friendship.status === "blocked" &&
    friendship.blockedBy?.toString() !== userId
  ) {
    throw forbidden("Solo quien bloqueó puede eliminar la relación");
  }

  if (["accepted", "blocked"].includes(friendship.status)) {
    const participantId =
      friendship.requesterId.toString() === userId
        ? friendship.recipientId.toString()
        : friendship.requesterId.toString();
    await deleteConversationsBetweenParticipants(userId, participantId);
  }

  const deletedFriendship =
    await friendshipRepository.deleteByIdForParticipantAtStatus(
      id,
      userId,
      friendship.status,
    );
  if (!deletedFriendship) {
    throw conflict("La solicitud de amistad cambió; vuelve a intentarlo");
  }

  await deleteFriendshipRequestNotification(id, { logger });
}

export async function cancelFriendshipRequest(id, userId, { logger } = {}) {
  if (!userId) throw unauthorized();

  const deletedFriendship = await friendshipRepository.cancelPendingRequest(
    id,
    userId,
  );
  if (deletedFriendship) {
    await deleteFriendshipRequestNotification(id, { logger });
    return;
  }

  const friendship = await friendshipRepository.findByIdForParticipant(id, userId);
  if (!friendship) throw notFound("Solicitud de amistad no encontrada");
  if (friendship.requesterId.toString() !== userId) {
    throw forbidden("Solo quien envió la solicitud puede cancelarla");
  }
  throw conflict("La solicitud de amistad cambió; vuelve a intentarlo");
}

export async function listPendingFriendships(userId, { direction }) {
  if (!userId) throw unauthorized();
  return friendshipRepository.listByParticipantAndStatus(
    userId,
    "pending",
    direction,
  );
}

async function ensureFriendsAreVisible(userId, targetUserId) {
  if (!userId) throw unauthorized();

  const targetUser = await UserRepository.findById(targetUserId);
  if (!targetUser) throw notFound("Usuario no encontrado");

  const blockedRelationship =
    await friendshipRepository.hasBlockedRelationshipBetween(
      userId,
      targetUserId,
    );
  if (blockedRelationship) throw notFound("Usuario no encontrado");
}

export async function countFriends(userId, targetUserId) {
  await ensureFriendsAreVisible(userId, targetUserId);
  return friendshipRepository.countAcceptedFriends(targetUserId);
}

export async function listFriends(userId, targetUserId, { page, limit }) {
  await ensureFriendsAreVisible(userId, targetUserId);

  const friends = await friendshipRepository.listAcceptedFriends(
    targetUserId,
    {
      skip: (page - 1) * limit,
      limit,
    },
  );
  const hasMore = friends.length > limit;

  return {
    friends: friends.slice(0, limit),
    page,
    limit,
    hasMore,
  };
}
