import { randomBytes } from "node:crypto";
import { Flower } from "../models/flowers.model.js";
import { keepsakeRepository as repo } from "../repositories/keepsake.repository.js";
import { UserRepository } from "../repositories/user.repository.js";
import {
  badRequest,
  createError,
  notFound,
  unauthorized,
} from "../utils/errors.js";

const CLAIM_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const CLAIM_XP = 10;
const GROWTH_STAGE_XP = 5;

function mapDuplicateError(err, location) {
  if (err?.code === 11000) {
    return location === "garden"
      ? createError(409, "Ese slot del jardín ya está ocupado", "SLOT_OCCUPIED")
      : createError(409, "Ya hay un recuerdo en el hogar", "HOME_OCCUPIED");
  }
  return err;
}

async function createPendingKeepsake(flowerId, message, sender, opts) {
  const flower = await Flower.findById(flowerId).lean();
  if (!flower || !flower.active) throw notFound("Flor no encontrada");

  return repo.create(
    {
      flowerId: flower._id,
      titleSnapshot: flower.name,
      message,
      sender,
      location: "inventory",
      claimToken: randomBytes(24).toString("base64url"),
      claimExpiresAt: new Date(Date.now() + CLAIM_TTL_MS),
    },
    opts,
  );
}

export async function createFromFlower(
  { user, flowerId, message = "", senderDisplayName },
  opts,
) {
  const sender = user?.uid
    ? {
        uid: user.uid,
        displayName: user.displayName ?? null,
        avatarId: user.avatarId ?? 1,
        avatarPath: user.avatarPath ?? null,
      }
    : { displayName: senderDisplayName ?? null, avatarId: 1 };

  return createPendingKeepsake(flowerId, message, sender, opts);
}

export async function createFromFlorist(
  { flowerId, message = "", senderUsername, senderDisplayName },
  opts,
) {
  const senderUser = senderUsername
    ? await UserRepository.findByUsername(senderUsername.toLowerCase())
    : null;
  const sender = senderUser
    ? {
        uid: senderUser.authUid,
        displayName: senderUser.username,
        avatarId: senderUser.avatarId,
      }
    : {
        displayName: senderDisplayName ?? senderUsername,
        avatarId: 1,
      };

  return createPendingKeepsake(flowerId, message, sender, opts);
}

export async function list(userId, { location, favorite } = {}) {
  const filter = { userId };
  if (location !== undefined) filter.location = location;
  if (favorite !== undefined) filter.favorite = favorite;

  return repo.findMany({ filter, sort: { receivedAt: -1 } });
}

export async function getOne(id, userId) {
  const keepsake = await repo.findOwned(id, userId);
  if (!keepsake) throw notFound("Recuerdo no encontrado");
  return keepsake;
}

export async function move(id, userId, { location, slot } = {}, opts) {
  if (!["inventory", "home", "garden"].includes(location)) {
    throw badRequest("Ubicación no válida");
  }
  if (
    location === "garden" &&
    (!Number.isInteger(slot) || slot < 1 || slot > 8)
  ) {
    throw createError(400, "El slot debe ser un entero entre 1 y 8", "INVALID_SLOT");
  }

  try {
    const placement =
      location === "garden"
        ? { slot, placedAt: new Date() }
        : location === "home"
          ? { slot: null, placedAt: new Date() } // CAMBIO: guarda también la fecha
          : null;

    const keepsake = await repo.updateLocation(
      id,
      userId,
      { location, placement },
      opts,
    );
    if (!keepsake) throw notFound("Recuerdo no encontrado");
    return keepsake;
  } catch (err) {
    throw mapDuplicateError(err, location);
  }
}

export const plant = (id, userId, slot, opts) =>
  move(id, userId, { location: "garden", slot }, opts);

export const unplant = (id, userId, opts) =>
  move(id, userId, { location: "inventory" }, opts);

export async function isPlanted(id, userId, opts) {
  return Boolean(await repo.existsInLocation(id, userId, "garden", opts));
}

export async function setFavorite(id, userId, value, opts) {
  const keepsake = await repo.setFavorite(id, userId, Boolean(value), opts);
  if (!keepsake) throw notFound("Recuerdo no encontrado");
  return keepsake;
}

export async function increaseGrowthStage(id, user, opts) {
  const authUid = user.uid ?? user.authUid;
  if (!authUid) throw unauthorized();

  const keepsake = await repo.incrementGrowthStage(id, user.id, opts);
  if (!keepsake) {
    const ownedKeepsake = await repo.findOwned(id, user.id, opts);
    if (!ownedKeepsake) throw notFound("Recuerdo no encontrado");
    if ((ownedKeepsake.growthStage ?? 1) >= 8) {
      throw createError(
        409,
        "El recuerdo ya alcanzó el nivel máximo de crecimiento",
        "MAX_GROWTH_STAGE",
      );
    }
    throw createError(
      409,
      "No se pudo aumentar el crecimiento",
      "GROWTH_STAGE_CONFLICT",
    );
  }

  const updatedUser = await UserRepository.addXp(
    authUid,
    GROWTH_STAGE_XP,
    opts,
  );
  if (!updatedUser) throw notFound("Usuario no encontrado");

  return { keepsake, progress: updatedUser.progress };
}

export async function remove(id, userId, opts) {
  const keepsake = await repo.deleteOwned(id, userId, opts);
  if (!keepsake) throw notFound("Recuerdo no encontrado");
  return keepsake;
}

export async function claim(token, user, opts) {
  const keepsake = await repo.claimByToken(
    token,
    { userId: user.id, uid: user.uid },
    opts,
  );
  if (!keepsake) {
    throw createError(
      400,
      "El código no es válido o ya fue usado",
      "INVALID_CLAIM_CODE",
    );
  }

  await UserRepository.addXp(user.uid ?? user.authUid, CLAIM_XP, opts);
  return keepsake;
}
