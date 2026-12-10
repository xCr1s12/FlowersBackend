import {
  countLikesReceivedByUser,
  createLike as createLikeService,
  deleteLike as deleteLikeService,
} from "../services/like.service.js";
import {
  createLikeSchema,
  likeIdParamsSchema,
} from "../schemas/like.schema.js";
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

export async function createLikeController(request, reply) {
  const input = validate(createLikeSchema, request.body);
  const like = await createLikeService(getAuthenticatedUserId(request), input);
  return reply.code(201).send(like);
}

export async function deleteLikeController(request, reply) {
  const { id } = validate(likeIdParamsSchema, request.params);
  await deleteLikeService(id, getAuthenticatedUserId(request));
  return reply.code(204).send();
}

export async function countReceivedLikesController(request, reply) {
  const count = await countLikesReceivedByUser(getAuthenticatedUserId(request));
  return reply.code(200).send({ count });
}