import {
  createFriendship,
  deleteFriendship,
  updateFriendshipStatus,
} from "../services/friendship.service.js";
import {
  createFriendshipSchema,
  friendshipIdParamsSchema,
  updateFriendshipStatusSchema,
} from "../schemas/friendship.schema.js";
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

export async function createFriendshipController(request, reply) {
  const input = validate(createFriendshipSchema, request.body);
  const friendship = await createFriendship(
    getAuthenticatedUserId(request),
    input,
    { logger: request.log },
  );
  return reply.code(201).send(friendship);
}

export async function updateFriendshipStatusController(request, reply) {
  const { id } = validate(friendshipIdParamsSchema, request.params);
  const { status } = validate(updateFriendshipStatusSchema, request.body);
  const friendship = await updateFriendshipStatus(
    id,
    getAuthenticatedUserId(request),
    status,
  );
  return reply.code(200).send(friendship);
}

export async function deleteFriendshipController(request, reply) {
  const { id } = validate(friendshipIdParamsSchema, request.params);
  await deleteFriendship(id, getAuthenticatedUserId(request));
  return reply.code(204).send();
}
