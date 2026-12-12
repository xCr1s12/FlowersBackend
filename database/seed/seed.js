import "dotenv/config";
import argon2 from "argon2";
import mongoose from "mongoose";
import { connectDB, disconnectDB } from "../connection.js";
import { ensureDatabaseSchemas } from "../ensureSchemas.js";
import { User } from "../../src/models/user.model.js";
import { Username } from "../../src/models/usernames.model.js";
import { Flower } from "../../src/models/flowers.model.js";
import { Keepsake } from "../../src/models/keepsake.model.js";
import { CURRENT_TERMS_VERSION } from "../../src/constants/terms.js";
import { getLevelFromXp } from "../../src/utils/progress.js";

const seedDate = new Date("2026-01-01T12:00:00.000Z");
const demoPassword = process.env.SEED_DEMO_PASSWORD ?? "Flowers123!";
const userIds = Array.from({ length: 10 }, (_, index) =>
  new mongoose.Types.ObjectId(`64f0000000000000000000${String(index + 1).padStart(2, "0")}`),
);
const flowerIds = Array.from({ length: 10 }, (_, index) =>
  new mongoose.Types.ObjectId(`64f1000000000000000000${String(index + 1).padStart(2, "0")}`),
);
const keepsakeIds = Array.from({ length: 10 }, (_, index) =>
  new mongoose.Types.ObjectId(`64f2000000000000000000${String(index + 1).padStart(2, "0")}`),
);

const flowerData = [
  ["rosa-roja", "Rosa roja", "#D94A64"],
  ["tulipan-amarillo", "Tulipán amarillo", "#E6B93D"],
  ["girasol", "Girasol", "#E5A62D"],
  ["lavanda", "Lavanda", "#9276C8"],
  ["margarita", "Margarita", "#F2E7D5"],
  ["clavel-rosa", "Clavel rosa", "#D982A5"],
  ["lirio-blanco", "Lirio blanco", "#E8E3D8"],
  ["orquidea", "Orquídea", "#B779B4"],
  ["peonia", "Peonía", "#E59AA6"],
  ["hortensia", "Hortensia", "#7799C9"],
];

const userNames = [
  "lucia.rios",
  "mateo.silva",
  "valentina.cruz",
  "santiago.vega",
  "camila.reyes",
  "benjamin.torres",
  "sofia.morales",
  "nicolas.fuentes",
  "isabella.castro",
  "gabriel.mendez",
];

export async function seed() {
  if (demoPassword.length < 8 || demoPassword.length > 72) {
    throw new Error("SEED_DEMO_PASSWORD debe tener entre 8 y 72 caracteres.");
  }

  await connectDB();
  try {
    const db = mongoose.connection.db;
    await ensureDatabaseSchemas(db);
    await Promise.all([User.init(), Username.init(), Flower.init(), Keepsake.init()]);

    const firstSeedUser = await User.findById(userIds[0])
      .select("+passwordHash")
      .lean();
    if (
      firstSeedUser &&
      (firstSeedUser.authUid !== "seed-user-01" ||
        firstSeedUser.usernameLower !== userNames[0])
    ) {
      throw new Error("El ID reservado para el primer usuario de seed ya está ocupado.");
    }

    const passwordHash =
      firstSeedUser &&
      (await argon2.verify(firstSeedUser.passwordHash, demoPassword))
        ? firstSeedUser.passwordHash
        : await argon2.hash(demoPassword);
    const users = userNames.map((username, index) => {
      const id = userIds[index];
      return {
        _id: id,
        authUid: `seed-user-${String(index + 1).padStart(2, "0")}`,
        username,
        usernameLower: username,
        role: "user",
        passwordHash,
        email: `${username.replace(".", "+")}@example.com`,
        profileDescription: `Jardinero de demostración ${index + 1}.`,
        avatarId: (index % 6) + 1,
        preferences: {
          language: "es",
          notificationsEnabled: true,
          soundsEnabled: true,
          ambienceEnabled: false,
        },
        progress: {
          xpTotal: index * 10,
          level: getLevelFromXp(index * 10),
        },
        terms: { version: CURRENT_TERMS_VERSION, acceptedAt: seedDate },
        createdAt: seedDate,
        updatedAt: seedDate,
      };
    });

    const flowers = flowerData.map(([slug, name, accentColor], index) => ({
      _id: flowerIds[index],
      slug,
      name,
      nameLower: name.toLowerCase(),
      accentColor,
      imagePath: `/images/flowers/${slug}.webp`,
      spritePath: `/images/flowers/${slug}-sprite.webp`,
      growthSpritePath: `/images/flowers/${slug}-growth-sprite.webp`,
      imageUrl: null,
      spriteUrl: null,
      growthSpriteUrl: null,
      assetVersion: 1,
      imageResizeMode: "contain",
      active: true,
      createdAt: seedDate,
      updatedAt: seedDate,
    }));

    const usernames = users.map((user) => ({
      _id: user.usernameLower,
      uid: user.authUid,
      createdAt: seedDate,
    }));

    const keepsakes = users.map((user, index) => {
      const location =
        index < 5 ? "inventory" : index < 7 ? "home" : "garden";
      const keepsake = {
        _id: keepsakeIds[index],
        userId: user._id,
        flowerId: flowerIds[index],
        titleSnapshot: flowerData[index][1],
        location,
        favorite: index % 2 === 0,
        receivedAt: new Date(seedDate.getTime() + index * 60_000),
        message: `Un detalle para ${user.username}.`,
        sender: {
          uid: `seed-sender-${String(index + 1).padStart(2, "0")}`,
          displayName: `Remitente ${index + 1}`,
          avatarId: (index % 6) + 1,
          avatarPath: null,
        },
        createdAt: seedDate,
        updatedAt: seedDate,
      };

      if (location === "home") {
        keepsake.placement = { slot: null, placedAt: seedDate };
      } else if (location === "garden") {
        keepsake.placement = { slot: 1, placedAt: seedDate };
      }
      return keepsake;
    });

    const upsert = (documents) =>
      documents.map((document) => ({
        replaceOne: {
          filter: { _id: document._id },
          replacement: document,
          upsert: true,
        },
      }));

    await User.collection.bulkWrite(upsert(users), { ordered: true });
    await Username.collection.bulkWrite(upsert(usernames), { ordered: true });
    await Flower.collection.bulkWrite(upsert(flowers), { ordered: true });
    await Keepsake.collection.bulkWrite(upsert(keepsakes), { ordered: true });

    for (const [name, documents] of [
      ["users", users],
      ["usernames", usernames],
      ["flowers", flowers],
      ["keepsakes", keepsakes],
    ]) {
      console.log(`${name}: ${documents.length} documentos de seed insertados/actualizados.`);
    }
    console.log("Contraseña demo configurada; consulta SEED_DEMO_PASSWORD o usa el valor predeterminado.");
  } finally {
    await disconnectDB();
  }
}

try {
  await seed();
} catch (error) {
  console.error("Error cargando los datos de demostración:", error);
  throw error;
}
