import {likeRepository} from "../repositories/like.repository.js"
import { UserRepository } from "../repositories/user.repository.js";
import { createNotification } from "./notification.service.js";
import { conflict, notFound, unauthorized } from "../utils/errors.js";

export async function createLike(
  userId,
  { targetType, targetId },
  { logger } = {},
) {
  if (!userId) throw unauthorized();

  const actor = await UserRepository.findById(userId);
  if (!actor) throw notFound("Usuario que da like no encontrado");

  if (targetType === "user" && !(await UserRepository.findById(targetId))) {
    throw notFound("Usuario destinatario no encontrado");
  }

  let like;
  try {
    like = await likeRepository.create({
      userId,
      actorUsername: actor.username,
      targetType,
      targetId,
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw conflict("Ya diste like a este elemento");
    }
    throw error;
  }

  if (targetType === "user" && targetId !== userId) {
    await createNotification(
      {
        scope: "user",
        recipientId: targetId,
        type: "new_like",
        title: "Nuevo like",
        body: `${like.actorUsername} le ha dado like a tu perfil.`,
        metadata: {
          likeId: like._id.toString(),
          actorId: userId,
          actorUsername: like.actorUsername,
          targetType,
        },
      },
      { logger },
    );
  }

  return like;
}
export async function deleteLike(id, userId) {
  if (!userId) throw unauthorized();

  const deletedLike = await likeRepository.deleteById(id, userId);
  if (!deletedLike) throw notFound("Like no encontrado");

  return deletedLike;
}

export async function deleteUserLike(targetId, userId) {
  if (!userId) throw unauthorized();

  const deletedLike = await likeRepository.deleteUserLike(targetId, userId);
  if (!deletedLike) throw notFound("Like no encontrado");

  return deletedLike;
}

export async function countLikesReceivedByUser(userId) {
  if (!userId) throw unauthorized();

  return likeRepository.countLikes("user", userId);
}

export async function getUserLikeStatus(userId, targetId) {
  if (!userId) throw unauthorized();

  return likeRepository.getUserLikeStatus(targetId, userId);
}

export async function getUserRanking(limit) {
  return likeRepository.getUserRanking(limit);
}

export async function getUserRankingPosition(userId) {
  const [user, count] = await Promise.all([
    UserRepository.findById(userId),
    likeRepository.countLikes("user", userId),
  ]);
  if (!user) throw notFound("Usuario no encontrado");

  if (count === 0) {
    return {
      userId: user._id.toString(),
      username: user.username,
      position: null,
      count: 0,
    };
  }

  const position = await likeRepository.getUserRankingPosition(userId, count);
  return {
    userId: user._id.toString(),
    username: user.username,
    position,
    count,
  };
}