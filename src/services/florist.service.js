import argon2 from "argon2";
import { FloristRepository } from "../repositories/florist.repository.js";
import { conflict, notFound, unauthorized } from "../utils/errors.js";

export async function registerFlorist({ name, password }) {
  const nameLower = name.toLowerCase();

  if (await FloristRepository.existsByName(nameLower)) {
    throw conflict("El nombre de la florería ya existe");
  }

  const passwordHash = await argon2.hash(password);

  try {
    return await FloristRepository.create({
      name,
      nameLower,
      passwordHash,
      permissions: "low",
    });
  } catch (error) {
    if (error.code === 11000) {
      throw conflict("El nombre de la florería ya existe");
    }
    throw error;
  }
}

export async function loginFlorist({ name, password }) {
  const florist = await FloristRepository.findByNameWithPassword(name.toLowerCase());

  if (!florist || !(await argon2.verify(florist.passwordHash, password))) {
    throw unauthorized("Credenciales inválidas");
  }

  const { passwordHash, ...safeFlorist } = florist;
  return safeFlorist;
}

export async function getFloristByUid(authUid) {
  const florist = await FloristRepository.findByUid(authUid);
  if (!florist) throw notFound("Florería no encontrada");
  return florist;
}
