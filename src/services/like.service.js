import {likeRepository} from "../repositories/like.repository.js"
import { conflict, notFound, unauthorized } from "../utils/errors.js";

export async function createLike(userId, { targetType, targetId }) {
  if (!userId) throw unauthorized();

  try {
    return await likeRepository.create({ userId, targetType, targetId });
  } catch (error) {
    if (error?.code === 11000) {
      throw conflict("Ya diste like a este elemento");
    }
    throw error;
  }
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