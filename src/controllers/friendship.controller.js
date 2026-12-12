import {
  cancelFriendshipRequest,
  countFriends,
  createFriendship,
  deleteFriendship,
  listFriends,
  listPendingFriendships,
  updateFriendshipStatus,
} from "../services/friendship.service.js";
import {
  createFriendshipSchema,
  friendshipIdParamSchema,
  friendshipListQuerySchema,
  friendsPaginationQuerySchema,
  userIdParamSchema,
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
  const { id } = validate(friendshipIdParamSchema, request.params);
  const { status } = validate(updateFriendshipStatusSchema, request.body);
  const friendship = await updateFriendshipStatus(
    id,
    getAuthenticatedUserId(request),
    status,
    { logger: request.log },
  );
  return reply.code(200).send(friendship);
}

export async function deleteFriendshipController(request, reply) {
  const { id } = validate(friendshipIdParamSchema, request.params);
  await deleteFriendship(id, getAuthenticatedUserId(request), {
    logger: request.log,
  });
  return reply.code(204).send();
}

export async function cancelFriendshipRequestController(request, reply) {
  const { id } = validate(friendshipIdParamSchema, request.params);
  await cancelFriendshipRequest(id, getAuthenticatedUserId(request), {
    logger: request.log,
  });
  return reply.code(204).send();
}

export async function listPendingFriendshipsController(request, reply) {
  const query = validate(friendshipListQuerySchema, request.query);
  const friendships = await listPendingFriendships(
    getAuthenticatedUserId(request),
    query,
  );
  return reply.code(200).send(friendships);
}

export async function countFriendsController(request, reply) {
  const { userId } = validate(userIdParamSchema, request.params);
  const count = await countFriends(
    getAuthenticatedUserId(request),
    userId,
  );
  return reply.code(200).send({ count });
}

export async function listFriendsController(request, reply) {
  const { userId } = validate(userIdParamSchema, request.params);
  const query = validate(friendsPaginationQuerySchema, request.query);
  const friends = await listFriends(
    getAuthenticatedUserId(request),
    userId,
    query,
  );
  return reply.code(200).send(friends);
}
