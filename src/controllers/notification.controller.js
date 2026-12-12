import {
  createGlobalPushNotification,
  createNotification,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notification.service.js";
import {
  createGlobalPushNotificationSchema,
  createNotificationSchema,
  notificationIdParamsSchema,
  notificationListQuerySchema,
} from "../schemas/notification.schema.js";
import { unauthorized, unprocessableEntity } from "../utils/errors.js";

function validate(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join(", ");
    throw unprocessableEntity(message);
  }
  return result.data;
}

function getAuthenticatedUserId(request) {
  const userId = request.authUser?._id;
  if (!userId) throw unauthorized();
  return userId.toString();
}

export async function createNotificationController(request, reply) {
  const input = validate(createNotificationSchema, request.body);
  const notification = await createNotification(input, { logger: request.log });
  return reply.code(201).send(notification);
}

export async function createGlobalPushNotificationController(request, reply) {
  const input = validate(createGlobalPushNotificationSchema, request.body);
  const notification = await createGlobalPushNotification(input, {
    logger: request.log,
  });
  return reply.code(201).send(notification);
}

export async function listNotificationsController(request, reply) {
  const query = validate(notificationListQuerySchema, request.query);
  const notifications = await listNotifications(
    getAuthenticatedUserId(request),
    query,
  );
  return reply.code(200).send(notifications);
}

export async function markNotificationReadController(request, reply) {
  const { id } = validate(notificationIdParamsSchema, request.params);
  const notification = await markNotificationRead(
    getAuthenticatedUserId(request),
    id,
  );
  return reply.code(200).send(notification);
}

export async function markAllNotificationsReadController(request, reply) {
  const result = await markAllNotificationsRead(getAuthenticatedUserId(request));
  return reply.code(200).send(result);
}
