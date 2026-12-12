import {
  deletePushToken,
  registerPushToken,
} from "../services/push-token.service.js";
import {
  deletePushTokenSchema,
  registerPushTokenSchema,
} from "../schemas/push-token.schema.js";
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
  return userId;
}

export async function registerPushTokenController(request, reply) {
  const input = validate(registerPushTokenSchema, request.body);
  await registerPushToken(getAuthenticatedUserId(request), input);
  return reply.code(200).send({ registered: true });
}

export async function deletePushTokenController(request, reply) {
  const { token } = validate(deletePushTokenSchema, request.body);
  await deletePushToken(getAuthenticatedUserId(request), token);
  return reply.code(204).send();
}
