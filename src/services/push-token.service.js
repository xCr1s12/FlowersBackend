import { pushTokenRepository } from "../repositories/push-token.repository.js";
import { unauthorized } from "../utils/errors.js";

export async function registerPushToken(userId, data) {
  if (!userId) throw unauthorized();

  return pushTokenRepository.upsert({ ...data, userId });
}

export async function deletePushToken(userId, token) {
  if (!userId) throw unauthorized();

  return pushTokenRepository.deleteByUserAndToken(userId, token);
}
