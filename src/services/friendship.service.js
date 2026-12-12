import { friendshipRepository } from "../repositories/friendship.repository.js";
import { UserRepository } from "../repositories/user.repository.js";
import { createNotification } from "./notification.service.js";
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

export async function updateFriendshipStatus(id, userId, status) {
  if (!userId) throw unauthorized();

  const friendship = await friendshipRepository.findByIdForParticipant(id, userId);
  if (!friendship) throw notFound("Solicitud de amistad no encontrada");

  if (status === "accepted") {
    if (friendship.recipientId.toString() !== userId) {
      throw forbidden("Solo el destinatario puede aceptar la solicitud");
    }
    if (friendship.status !== "pending") {
      throw conflict("Solo puedes aceptar solicitudes pendientes");
    }
  } else if (friendship.status === "blocked") {
    throw conflict("La relación de amistad ya está bloqueada");
  }

  const updatedFriendship = await friendshipRepository.updateStatus(
    id,
    userId,
    status,
  );
  if (!updatedFriendship) {
    throw conflict("La solicitud de amistad cambió; vuelve a intentarlo");
  }

  return updatedFriendship;
}

export async function deleteFriendship(id, userId) {
  if (!userId) throw unauthorized();

  const deletedFriendship = await friendshipRepository.deleteByIdForParticipant(
    id,
    userId,
  );
  if (!deletedFriendship) {
    throw notFound("Relación de amistad no encontrada");
  }
}
