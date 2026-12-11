import { createMessage, deleteMessage } from "../services/message.service.js";
import {
  createMessageSchema,
  deleteMessageSchema,
  messageIdParamsSchema,
} from "../schemas/message.schema.js";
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

export async function createMessageController(request, reply) {
  const input = validate(createMessageSchema, request.body);
  const message = await createMessage(getAuthenticatedUserId(request), input);
  return reply.code(201).send(message);
}

export async function deleteMessageController(request, reply) {
  const { id } = validate(messageIdParamsSchema, request.params);
  const input = validate(deleteMessageSchema, request.body);
  const result = await deleteMessage(getAuthenticatedUserId(request), id, input);
  return reply.code(200).send(result);
}
