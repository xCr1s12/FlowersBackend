import {
  claim as claimKeepsake,
  createFromFlorist,
  createFromFlower,
  getOne,
  increaseGrowthStage,
  isPlanted,
  list,
  move,
  plant,
  remove,
  setFavorite,
  unplant,
} from "../services/keepsake.service.js";
import {
  claimKeepsakeSchema,
  createFloristKeepsakeSchema,
  createKeepsakeSchema,
  keepsakeIdParamsSchema,
  listKeepsakesQuerySchema,
  moveKeepsakeSchema,
  plantKeepsakeSchema,
  setFavoriteSchema,
} from "../schemas/keepsake.schema.js";
import { UserRepository } from "../repositories/user.repository.js";
import {
  notFound,
  unauthorized,
  unprocessableEntity,
} from "../utils/errors.js";

function validate(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join(", ");
    throw unprocessableEntity(message);
  }
  return result.data;
}

async function getUser(request) {
  if (!request.user) throw unauthorized();
  if (request.user.id) return request.user;

  const authUid = request.user.authUid ?? request.user.sub;
  if (!authUid) throw unauthorized();

  const user = await UserRepository.findByUid(authUid);
  if (!user) throw notFound("Usuario no encontrado");

  return {
    ...request.user,
    ...user,
    id: user._id.toString(),
    uid: user.authUid,
    displayName: user.username,
  };
}

export const keepsakeController = {
  async create(request, reply) {
    const input = validate(createKeepsakeSchema, request.body);
    const keepsake = await createFromFlower({
      user: await getUser(request),
      ...input,
    });
    return reply.code(201).send(keepsake);
  },

  async createFromFlorist(request, reply) {
    const input = validate(createFloristKeepsakeSchema, request.body);
    const keepsake = await createFromFlorist(input);
    return reply.code(201).send(keepsake);
  },

  async list(request, reply) {
    const query = validate(listKeepsakesQuerySchema, request.query);
    const keepsakes = await list((await getUser(request)).id, query);
    return reply.code(200).send(keepsakes);
  },

  async getOne(request, reply) {
    const { id } = validate(keepsakeIdParamsSchema, request.params);
    const keepsake = await getOne(id, (await getUser(request)).id);
    return reply.code(200).send(keepsake);
  },

  async move(request, reply) {
    const { id } = validate(keepsakeIdParamsSchema, request.params);
    const input = validate(moveKeepsakeSchema, request.body);
    const keepsake = await move(id, (await getUser(request)).id, input);
    return reply.code(200).send(keepsake);
  },

  async plant(request, reply) {
    const { id } = validate(keepsakeIdParamsSchema, request.params);
    const { slot } = validate(plantKeepsakeSchema, request.body);
    const keepsake = await plant(id, (await getUser(request)).id, slot);
    return reply.code(200).send(keepsake);
  },

  async unplant(request, reply) {
    const { id } = validate(keepsakeIdParamsSchema, request.params);
    const keepsake = await unplant(id, (await getUser(request)).id);
    return reply.code(200).send(keepsake);
  },

  async isPlanted(request, reply) {
    const { id } = validate(keepsakeIdParamsSchema, request.params);
    const planted = await isPlanted(id, (await getUser(request)).id);
    return reply.code(200).send({ planted });
  },

  async setFavorite(request, reply) {
    const { id } = validate(keepsakeIdParamsSchema, request.params);
    const { favorite } = validate(setFavoriteSchema, request.body);
    const keepsake = await setFavorite(id, (await getUser(request)).id, favorite);
    return reply.code(200).send(keepsake);
  },

  async increaseGrowthStage(request, reply) {
    const { id } = validate(keepsakeIdParamsSchema, request.params);
    const result = await increaseGrowthStage(id, await getUser(request));
    return reply.code(200).send(result);
  },

  async remove(request, reply) {
    const { id } = validate(keepsakeIdParamsSchema, request.params);
    await remove(id, (await getUser(request)).id);
    return reply.code(204).send();
  },

  async claim(request, reply) {
    const { token } = validate(claimKeepsakeSchema, request.body);
    const keepsake = await claimKeepsake(token, await getUser(request));
    return reply.code(200).send(keepsake);
  },
};