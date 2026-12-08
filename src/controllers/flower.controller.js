import {
  createFlower,
  getFlowerBySlug,
  listFlowers,
} from "../services/flower.service.js";
import {
  createFlowerSchema,
  flowerSlugParamsSchema,
} from "../schemas/flower.schema.js";
import { unprocessableEntity } from "../utils/errors.js";

function validate(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join(", ");
    throw unprocessableEntity(message);
  }
  return result.data;
}

export async function createFlowerController(request, reply) {
  const data = validate(createFlowerSchema, request.body);
  const flower = await createFlower(data);
  return reply.code(201).send(flower);
}

export async function listFlowersController(_request, reply) {
  const flowers = await listFlowers();
  return reply.code(200).send(flowers);
}

export async function getFlowerController(request, reply) {
  const { slug } = validate(flowerSlugParamsSchema, request.params);
  const flower = await getFlowerBySlug(slug.toLowerCase());
  return reply.code(200).send(flower);
}
