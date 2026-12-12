import { UserRepository } from "../repositories/user.repository.js";
import { notificationRepository } from "../repositories/notification.repository.js";
import { notFound } from "../utils/errors.js";

export async function createNotification(data) {
  if (
    data.scope === "user" &&
    !(await UserRepository.findById(data.recipientId))
  ) {
    throw notFound("Usuario destinatario no encontrado");
  }

  return notificationRepository.create(data);
}
