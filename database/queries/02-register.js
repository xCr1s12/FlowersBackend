import argon2 from "argon2";
import mongoose from "mongoose";
import { CURRENT_TERMS_VERSION } from "../../src/constants/terms.js";
import { User } from "../../src/models/user.model.js";
import { Username } from "../../src/models/usernames.model.js";
import { printResult, runQuery } from "./helpers.js";

await runQuery(async () => {
  const username = "consulta.nueva";
  const usernameLower = username.toLowerCase();
  const userId = new mongoose.Types.ObjectId("64f300000000000000000001");
  const existing = await User.findOne({ usernameLower }).lean();
  const existingId = await User.findById(userId).lean();

  if (existing && !existing.authUid.startsWith("query-register-")) {
    throw new Error(`El usuario '${username}' ya existe y no pertenece a esta consulta.`);
  }
  if (
    (existing && !existing._id.equals(userId)) ||
    (existingId && existingId.authUid !== "query-register-demo")
  ) {
    throw new Error("Los datos reservados para la consulta de registro ya están ocupados.");
  }

  const now = new Date("2026-01-02T12:00:00.000Z");
  const authUid = "query-register-demo";
  const user = {
    _id: userId,
    authUid,
    username,
    usernameLower,
    role: "user",
    passwordHash: await argon2.hash("Flowers123!"),
    email: "consulta.nueva@example.com",
    profileDescription: "Usuario temporal de demostración.",
    avatarId: 1,
    preferences: {
      language: "es",
      notificationsEnabled: true,
      soundsEnabled: true,
      ambienceEnabled: false,
    },
    progress: { xpTotal: 0, level: 1 },
    terms: { version: CURRENT_TERMS_VERSION, acceptedAt: now },
    createdAt: now,
    updatedAt: now,
  };

  await User.collection.replaceOne({ _id: userId }, user, { upsert: true });
  await Username.collection.replaceOne(
    { _id: usernameLower },
    { _id: usernameLower, uid: authUid, createdAt: now },
    { upsert: true },
  );

  let duplicateRejected = false;
  const duplicateId = new mongoose.Types.ObjectId("64f300000000000000000002");
  try {
    await User.collection.insertOne({
      ...user,
      _id: duplicateId,
      authUid: "query-register-duplicate",
    });
  } catch (error) {
    if (error.code !== 11000) throw error;
    duplicateRejected = true;
  }
  if (!duplicateRejected) {
    await User.collection.deleteOne({ _id: duplicateId });
    throw new Error("El índice único no rechazó el nombre de usuario duplicado.");
  }

  printResult("Usuario de demostración registrado; duplicado rechazado:", {
    username,
    usernameLower,
    duplicateRejected,
  });
});
