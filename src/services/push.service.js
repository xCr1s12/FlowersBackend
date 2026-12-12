import { Expo } from "expo-server-sdk";
import { UserRepository } from "../repositories/user.repository.js";
import { pushTokenRepository } from "../repositories/push-token.repository.js";

const expo = new Expo({
  accessToken: process.env.EXPO_ACCESS_TOKEN || undefined,
});

function logFailure(logger, error, message, context = {}) {
  if (logger?.error) {
    logger.error({ err: error, ...context }, message);
    return;
  }
  console.error(message, error);
}

function logWarning(logger, context, message) {
  if (logger?.warn) {
    logger.warn(context, message);
    return;
  }
  console.warn(message, context);
}

export async function sendNotificationPush(notification, logger) {
  if (notification.scope !== "user" || !notification.recipientId) return;

  const user = await UserRepository.findNotificationPreferencesById(
    notification.recipientId,
  );
  if (!user || user.preferences?.notificationsEnabled === false) return;

  const registrations = await pushTokenRepository.findByUserId(user._id);
  const messages = registrations
    .filter(({ token }) => Expo.isExpoPushToken(token))
    .map(({ token }) => ({
      to: token,
      sound: "default",
      title: notification.title,
      body: notification.body,
      data: {
        notificationId: notification._id.toString(),
        type: notification.type,
        metadata: notification.metadata ?? {},
      },
    }));

  await dispatchPushMessages(messages, notification, logger);
}

export async function sendGlobalNotificationPush(notification, logger) {
  if (notification.scope !== "global") return;

  const registrations =
    await pushTokenRepository.findForNotificationsEnabledUsers();
  const messages = registrations
    .filter(({ token }) => Expo.isExpoPushToken(token))
    .map(({ token }) => ({
      to: token,
      sound: "default",
      title: notification.title,
      body: notification.body,
      data: {
        notificationId: notification._id.toString(),
        type: notification.type,
        metadata: notification.metadata ?? {},
      },
    }));

  await dispatchPushMessages(messages, notification, logger);
}

async function dispatchPushMessages(messages, notification, logger) {
  for (const chunk of expo.chunkPushNotifications(messages)) {
    const tickets = await expo.sendPushNotificationsAsync(chunk);

    await Promise.all(
      tickets.map(async (ticket, index) => {
        if (ticket.status !== "error") return;

        if (ticket.details?.error === "DeviceNotRegistered") {
          const message = chunk[index];
          if (message) await pushTokenRepository.deleteByToken(message.to);
          return;
        }

        logWarning(
          logger,
          {
            notificationId: notification._id.toString(),
            error: ticket.details?.error ?? ticket.message,
          },
          "Expo no aceptó una notificación push",
        );
      }),
    );
  }
}

export function logPushDispatchFailure(logger, error, notificationId) {
  logFailure(
    logger,
    error,
    "No se pudo completar el envío push; la notificación in-app se conservó",
    { notificationId },
  );
}
