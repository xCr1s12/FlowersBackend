import { flowerRepository } from "../repositories/flower.repository.js";
import { conflict, notFound } from "../utils/errors.js";

export async function createFlower(data) {
  try {
    return await flowerRepository.create(data);
  } catch (error) {
    if (error.code === 11000) {
      if (error.keyPattern?.slug) {
        throw conflict("Ya existe una flor con ese slug");
      }
      if (error.keyPattern?.nameLower) {
        throw conflict("Ya existe una flor con ese nombre");
      }
      throw conflict("La flor ya existe");
    }
    throw error;
  }
}

export async function listFlowers() {
  return flowerRepository.findActive();
}

export async function getFlowerBySlug(slug) {
  const flower = await flowerRepository.findActiveBySlug(slug);
  if (!flower) throw notFound("Flor no encontrada");
  return flower;
}
