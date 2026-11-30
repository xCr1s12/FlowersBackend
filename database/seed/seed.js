const mongoose = require("mongoose");
const { seedFlowers } = require("./flowers.js");
const { seedUsers, syncUserGiftStats } = require("./users.js");
const { seedObsequios } = require("./obsequios.js");
const { seedGarden } = require("./garden.js");

const validators = [
  {
    collection: "flowers",
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["slug", "name", "imageUrl"],
        properties: {
          slug: { bsonType: "string", pattern: "^[a-z0-9]+(-[a-z0-9]+)*$" },
          name: {
            bsonType: "object",
            required: ["es", "en"],
            properties: { es: { bsonType: "string" }, en: { bsonType: "string" } },
          },
          imageUrl: { bsonType: "string" },
          badge: { bsonType: "string" },
          order: { bsonType: "int" },
          isActive: { bsonType: "bool" },
          createdAt: { bsonType: "date" },
          updatedAt: { bsonType: "date" },
        },
      },
    },
  },
  {
    collection: "users",
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: [
          "username",
          "usernameLower",
          "email",
          "passwordHash",
          "level",
          "xp",
          "stats",
          "settings",
          "terms",
        ],
        properties: {
          username: { bsonType: "string", minLength: 3, maxLength: 20 },
          usernameLower: { bsonType: "string" },
          email: {
            bsonType: "string",
            pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$",
            maxLength: 254,
          },
          emailVerified: { bsonType: "bool" },
          passwordHash: { bsonType: "string" },
          displayName: { bsonType: "string", maxLength: 16 },
          bio: { bsonType: "string", maxLength: 60 },
          avatarId: { bsonType: "string" },
          level: { bsonType: "int", minimum: 1 },
          xp: { bsonType: "int", minimum: 0 },
          homeObsequioId: { bsonType: ["objectId", "null"] },
          stats: {
            bsonType: "object",
            required: ["memories", "inGarden"],
            properties: {
              memories: { bsonType: "int", minimum: 0 },
              inGarden: { bsonType: "int", minimum: 0 },
            },
          },
          settings: {
            bsonType: "object",
            required: ["notifications", "sounds", "ambientMusic", "language"],
            properties: {
              notifications: { bsonType: "bool" },
              sounds: { bsonType: "bool" },
              ambientMusic: { bsonType: "bool" },
              language: { enum: ["es", "en"] },
            },
          },
          terms: {
            bsonType: "object",
            required: ["version", "acceptedAt"],
            properties: {
              version: { bsonType: "string" },
              acceptedAt: { bsonType: "date" },
            },
          },
          lastLoginAt: { bsonType: ["date", "null"] },
          createdAt: { bsonType: "date" },
          updatedAt: { bsonType: "date" },
        },
      },
    },
  },
  {
    collection: "obsequios",
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["ownerId", "flower", "sender", "receivedAt", "isFavorite", "location"],
        properties: {
          ownerId: { bsonType: "objectId" },
          flower: {
            bsonType: "object",
            required: ["flowerId", "slug", "name", "imageUrl"],
            properties: {
              flowerId: { bsonType: "objectId" },
              slug: { bsonType: "string" },
              name: {
                bsonType: "object",
                required: ["es", "en"],
                properties: { es: { bsonType: "string" }, en: { bsonType: "string" } },
              },
              imageUrl: { bsonType: "string" },
              badge: { bsonType: "string" },
            },
          },
          message: { bsonType: "string", maxLength: 120 },
          sender: {
            bsonType: "object",
            required: ["name"],
            properties: {
              uid: { bsonType: ["objectId", "null"] },
              name: { bsonType: "string" },
              avatarId: { bsonType: "string" },
            },
          },
          receivedAt: { bsonType: "date" },
          isFavorite: { bsonType: "bool" },
          location: { enum: ["inventory", "home", "garden"] },
          createdAt: { bsonType: "date" },
          updatedAt: { bsonType: "date" },
        },
      },
    },
  },
  {
    collection: "gardens",
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["ownerId", "slot", "obsequioId"],
        properties: {
          ownerId: { bsonType: "objectId" },
          slot: { bsonType: "int", minimum: 1, maximum: 12 },
          obsequioId: { bsonType: "objectId" },
          plantedAt: { bsonType: "date" },
          createdAt: { bsonType: "date" },
          updatedAt: { bsonType: "date" },
        },
      },
    },
  },
];

async function ensureCollection(db, name) {
  const exists = await db.listCollections({ name }, { nameOnly: true }).hasNext();
  if (!exists) await db.createCollection(name);
}

async function seedDatabase() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("Falta MONGO_URI");

  await mongoose.connect(uri);
  const db = mongoose.connection.db;

  try {
    for (const { collection, validator } of validators) {
      await ensureCollection(db, collection);
      await db.command({
        collMod: collection,
        validator,
        validationLevel: "strict",
        validationAction: "error",
      });
      console.log(`Validador aplicado a "${collection}"`);
    }

    await db.collection("users").createIndex({ usernameLower: 1 }, { unique: true });
    await db.collection("users").createIndex({ email: 1 }, { unique: true });
    await db.collection("flowers").createIndex({ slug: 1 }, { unique: true });
    await db.collection("obsequios").createIndex({ ownerId: 1, receivedAt: -1 });
    await db.collection("obsequios").createIndex({ ownerId: 1, isFavorite: 1, receivedAt: -1 });
    await db.collection("obsequios").createIndex({ ownerId: 1, location: 1 });
    await db.collection("gardens").createIndex({ ownerId: 1, slot: 1 }, { unique: true });
    await db.collection("gardens").createIndex({ obsequioId: 1 }, { unique: true });

    await seedFlowers(db);
    await seedUsers(db);
    await seedObsequios(db);
    await seedGarden(db);
    await syncUserGiftStats(db);
    console.log("Carga de datos de prueba completada");
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  seedDatabase().catch((error) => {
    console.error("Error al cargar los datos de prueba:", error);
    process.exitCode = 1;
  });
}

module.exports = { seedDatabase };
