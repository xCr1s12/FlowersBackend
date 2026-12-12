import {
  createConversation,
  clearConversationForParticipant,
  listConversations,
  listConversationMessages,
} from "../services/conversation.service.js";
import {
  conversationIdParamsSchema,
  createConversationSchema,
  conversationListQuerySchema,
} from "../schemas/conversation.schema.js";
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

export async function createConversationController(request, reply) {
  const input = validate(createConversationSchema, request.body);
  const { conversation, created } = await createConversation(
    getAuthenticatedUserId(request),
    input,
  );
  return reply.code(created ? 201 : 200).send(conversation);
}

export async function listConversationsController(request, reply) {
  const query = validate(conversationListQuerySchema, request.query);
  const conversations = await listConversations(
    getAuthenticatedUserId(request),
    query,
  );
  return reply.code(200).send(conversations);
}

export async function clearConversationController(request, reply) {
  const { id } = validate(conversationIdParamsSchema, request.params);
  await clearConversationForParticipant(id, getAuthenticatedUserId(request));
  return reply.code(204).send();
}

export async function listConversationMessagesController(request, reply) {
  const { id } = validate(conversationIdParamsSchema, request.params);
  const messages = await listConversationMessages(
    id,
    getAuthenticatedUserId(request),
  );
  return reply.code(200).send(messages);
}
