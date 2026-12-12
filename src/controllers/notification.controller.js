import { createNotification } from "../services/notification.service.js";
import { createNotificationSchema } from "../schemas/notification.schema.js";
import { unprocessableEntity } from "../utils/errors.js";

function validate(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join(", ");
    throw unprocessableEntity(message);
  }
  return result.data;
}

export async function createNotificationController(request, reply) {
  const input = validate(createNotificationSchema, request.body);
  const notification = await createNotification(input);
  return reply.code(201).send(notification);
}
