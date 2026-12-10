import { loginFlorist, registerFlorist } from "../services/florist.service.js";
import { floristLoginSchema, floristRegisterSchema } from "../schemas/florist.schema.js";
import { unprocessableEntity } from "../utils/errors.js";

function validate(schema, body) {
  const result = schema.safeParse(body);
  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join(", ");
    throw unprocessableEntity(message);
  }
  return result.data;
}

export async function registerFloristController(request, reply) {
  const input = validate(floristRegisterSchema, request.body);
  const florist = await registerFlorist(input);
  const token = await reply.jwtSign(
    { authUid: florist.authUid, identity: "florist" },
    { expiresIn: "7d" },
  );
  return reply.code(201).send({ florist, token });
}

export async function loginFloristController(request, reply) {
  const input = validate(floristLoginSchema, request.body);
  const florist = await loginFlorist(input);
  const token = await reply.jwtSign(
    { authUid: florist.authUid, identity: "florist" },
    { expiresIn: "7d" },
  );
  return reply.code(200).send({ florist, token });
}
