import argon2 from "argon2";
import { UserRepository } from "../repositories/user.repository.js";
import { CURRENT_TERMS_VERSION } from "../constants/terms.js";
import {
  badRequest,
  conflict,
  notFound,
  unauthorized,
} from "../utils/errors.js";

export async function register({ password, acceptTerms, ...profile }) {
  const usernameLower = profile.username.toLowerCase();

  if (await UserRepository.existsByUsername(usernameLower)) {
    throw conflict("El nombre de usuario ya existe");
  }
  if (await UserRepository.existsByEmail(profile.email)) {
    throw conflict("El correo ya está registrado");
  }

  const passwordHash = await argon2.hash(password);

  try {
    return await UserRepository.create({
      ...profile,
      passwordHash,
      terms: {
        version: CURRENT_TERMS_VERSION,
        acceptedAt: new Date(),
      },
    });
  } catch (e) {
    if (e.code === 11000) {
      if (e.keyPattern?.email) throw conflict("El correo ya está registrado");
      throw conflict("El nombre de usuario ya existe");
    }
    throw e;
  }
}

export async function login({ identifier, password }) {
  const user = await UserRepository.findByIdentifier(identifier);

  if (!user || !(await argon2.verify(user.passwordHash, password))) {
    throw unauthorized("Credenciales inválidas");
  }

  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

export async function getUserByUsername(username) {
  const usernameLower = username.trim().toLowerCase();
  const user = await UserRepository.findByUsername(usernameLower);
  if (!user) throw notFound("Usuario no encontrado");

  const {
    username: userUsername,
    profileDescription,
    avatarId,
    preferences,
    progress,
    createdAt,
    updatedAt,
  } = user;

  return {
    id: user._id.toString(),
    username: userUsername,
    profileDescription,
    avatarId,
    preferences,
    progress,
    createdAt,
    updatedAt,
  };
}

export async function updateProfile(authUid, { username, preferences, ...rest }) {
  const patch = { ...rest };

  if (preferences !== undefined) {
    for (const [key, value] of Object.entries(preferences)) {
      patch[`preferences.${key}`] = value;
    }
  }

  if (username !== undefined) {
    const usernameLower = username.toLowerCase();
    const taken = await UserRepository.findOne({ usernameLower });
    if (taken && taken.authUid !== authUid) {
      throw conflict("El nombre de usuario ya existe");
    }
    patch.username = username;
    patch.usernameLower = usernameLower;
  }

  if (Object.keys(patch).length === 0) {
    throw badRequest("No hay campos para actualizar");
  }

  try {
    const user = await UserRepository.updateByAuthUid(authUid, patch);
    if (!user) throw notFound("Usuario no encontrado");
    return user;
  } catch (e) {
    if (e.code === 11000) throw conflict("El nombre de usuario ya existe");
    throw e;
  }
}

export async function gainXp(authUid, amount = 10) {
  const user = await UserRepository.addXp(authUid, amount);
  if (!user) throw notFound("Usuario no encontrado");

  return {
    xpGained: amount,
    progress: user.progress,
  };
}

export async function updatePreferences(authUid, preferences) {
  const patch = {};
  for (const [key, value] of Object.entries(preferences)) {
    patch[`preferences.${key}`] = value;
  }

  if (Object.keys(patch).length === 0) {
    throw badRequest("No hay ajustes para actualizar");
  }

  const user = await UserRepository.updateByAuthUid(authUid, patch);
  if (!user) throw notFound("Usuario no encontrado");
  return user;
}

export async function changeEmail(authUid, { email, currentPassword }) {
  const current = await UserRepository.findByAuthUidWithPassword(authUid);
  if (!current) throw notFound("Usuario no encontrado");

  if (!(await argon2.verify(current.passwordHash, currentPassword))) {
    throw unauthorized("Contraseña incorrecta");
  }

  const taken = await UserRepository.findOne({ email });
  if (taken && taken.authUid !== authUid) {
    throw conflict("El correo ya está registrado");
  }

  try {
    return await UserRepository.updateByAuthUid(authUid, { email });
  } catch (e) {
    if (e.code === 11000) throw conflict("El correo ya está registrado");
    throw e;
  }
}

export async function changePassword(authUid, { currentPassword, newPassword }) {
  const current = await UserRepository.findByAuthUidWithPassword(authUid);
  if (!current) throw notFound("Usuario no encontrado");

  if (!(await argon2.verify(current.passwordHash, currentPassword))) {
    throw unauthorized("Contraseña actual incorrecta");
  }

  const passwordHash = await argon2.hash(newPassword);
  await UserRepository.updateByAuthUid(authUid, { passwordHash });
  return { ok: true };
}