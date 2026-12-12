import { UserRepository } from "../repositories/user.repository.js";
import { notificationRepository } from "../repositories/notification.repository.js";
import { notFound, unauthorized } from "../utils/errors.js";
import {
  logPushDispatchFailure,
  sendGlobalNotificationPush,
  sendNotificationPush,
} from "./push.service.js";

export async function createNotification(data, { logger } = {}) {
  if (
    data.scope === "user" &&
    !(await UserRepository.findById(data.recipientId))
  ) {
    throw notFound("Usuario destinatario no encontrado");
  }

  const notification = await notificationRepository.create(data);
  if (notification.scope === "user") {
    void sendNotificationPush(notification, logger).catch((error) => {
      logPushDispatchFailure(logger, error, notification._id.toString());
    });
  }

  return notification;
}

export async function createGlobalPushNotification(data, { logger } = {}) {
  const notification = await notificationRepository.create({
    ...data,
    recipientId: null,
  });
  void sendGlobalNotificationPush(notification, logger).catch((error) => {
    logPushDispatchFailure(logger, error, notification._id.toString());
  });

  return notification;
}

export async function deleteFriendshipRequestNotification(
  friendshipId,
  { logger } = {},
) {
  try {
    await notificationRepository.deleteByFriendshipId(friendshipId);
  } catch (error) {
    if (logger?.error) {
      logger.error(
        { err: error, friendshipId },
        "No se pudo eliminar la notificación de solicitud de amistad",
      );
    } else {
      console.error(
        "No se pudo eliminar la notificación de solicitud de amistad",
        error,
      );
    }
  }
}

function toNotificationResponse(notification, userId) {
  const { readBy = [], ...visibleNotification } = notification;
  const isRead = notification.scope === "global"
    ? readBy.some((readerId) => readerId.toString() === userId)
    : Boolean(notification.readAt);

  return { ...visibleNotification, isRead };
}

export async function listNotifications(userId, { page, limit }) {
  if (!userId) throw unauthorized();

  const notifications = await notificationRepository.listVisibleToUser(
    userId,
    {
      skip: (page - 1) * limit,
      limit,
      now: new Date(),
    },
  );
  const hasMore = notifications.length > limit;

  return {
    notifications: notifications
      .slice(0, limit)
      .map((notification) => toNotificationResponse(notification, userId)),
    page,
    limit,
    hasMore,
  };
}

export async function markNotificationRead(userId, id) {
  if (!userId) throw unauthorized();

  const notification = await notificationRepository.markRead(
    id,
    userId,
    new Date(),
  );
  if (!notification) throw notFound("Notificación no encontrada");

  return toNotificationResponse(notification, userId);
}

export async function markAllNotificationsRead(userId) {
  if (!userId) throw unauthorized();

  const updated = await notificationRepository.markAllRead(userId, new Date());
  return { updated };
}
