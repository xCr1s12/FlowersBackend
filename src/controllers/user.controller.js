import {
  changeEmail,
  changePassword,
  getUserByUsername,
  getUserStatsByUsername,
  login,
  register,
  gainXp,
  updatePreferences,
  updateProfile,
} from "../services/user.service.js";
import {
  changeEmailSchema,
  changePasswordSchema,
  gainXpSchema,
  loginSchema,
  registerSchema,
  updatePreferencesSchema,
  updateProfileSchema,
  usernameParamsSchema,
} from "../schemas/user.schema.js";
import { unauthorized, unprocessableEntity } from "../utils/errors.js";

function validate(schema, body) {
  const result = schema.safeParse(body);
  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join(", ");
    throw unprocessableEntity(message);
  }
  return result.data;
}

function getAuthUid(request) {
  const authUid = request.user?.authUid ?? request.user?.sub;
  if (!authUid) throw unauthorized();
  return authUid;
}

export async function registerController(request, reply) {
  const input = validate(registerSchema, request.body);
  const user = await register(input);
  const token = await reply.jwtSign(
    { authUid: user.authUid },
    { expiresIn: "7d" },
  );
  return reply.code(201).send({ user, token });
}

export async function loginController(request, reply) {
  const input = validate(loginSchema, request.body);
  const user = await login(input);
  const token = await reply.jwtSign(
    { authUid: user.authUid },
    { expiresIn: "7d" },
  );
  return reply.code(200).send({ user, token });
}

export async function updateProfileController(request, reply) {
  const input = validate(updateProfileSchema, request.body);
  const user = await updateProfile(getAuthUid(request), input);
  return reply.code(200).send(user);
}

export async function gainXpController(request, reply) {
  const input = validate(gainXpSchema, request.body ?? {});
  const result = await gainXp(getAuthUid(request), input.amount);
  return reply.code(200).send(result);
}

export async function updatePreferencesController(request, reply) {
  const input = validate(updatePreferencesSchema, request.body);
  const user = await updatePreferences(getAuthUid(request), input);
  return reply.code(200).send(user);
}

export async function getUserByUsernameController(request, reply) {
  const { username } = validate(usernameParamsSchema, request.params);
  const user = await getUserByUsername(username);
  return reply.code(200).send(user);
}

export async function getUserStatsController(request, reply) {
  const { username } = validate(usernameParamsSchema, request.params);
  const stats = await getUserStatsByUsername(username);
  return reply.code(200).send(stats);
}

export async function changeEmailController(request, reply) {
  const input = validate(changeEmailSchema, request.body);
  const user = await changeEmail(getAuthUid(request), input);
  return reply.code(200).send(user);
}

export async function changePasswordController(request, reply) {
  const input = validate(changePasswordSchema, request.body);
  const result = await changePassword(getAuthUid(request), input);
  return reply.code(200).send(result);
}