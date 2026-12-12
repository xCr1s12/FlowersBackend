export const userSchemaValidator = {
  $jsonSchema: {
    bsonType: "object",
    required: [
      "authUid",
      "username",
      "usernameLower",
      "passwordHash",
      "preferences",
      "progress",
      "terms",
    ],
    properties: {
      _id: { bsonType: "objectId" },
      authUid: { bsonType: "string" },
      username: { bsonType: "string", minLength: 3, maxLength: 25 },
      usernameLower: { bsonType: "string" },
      role: { enum: ["user", "admin"] },
      passwordHash: { bsonType: "string" },
      email: { bsonType: ["string", "null"], maxLength: 254 },
      profileDescription: { bsonType: ["string", "null"], maxLength: 160 },
      avatarId: {
        bsonType: ["int", "long", "double"],
        minimum: 1,
        maximum: 6,
      },
      preferences: {
        bsonType: "object",
        required: [
          "language",
          "notificationsEnabled",
          "soundsEnabled",
          "ambienceEnabled",
        ],
        properties: {
          language: { enum: ["es", "en", "it"] },
          notificationsEnabled: { bsonType: "bool" },
          soundsEnabled: { bsonType: "bool" },
          ambienceEnabled: { bsonType: "bool" },
        },
      },
      progress: {
        bsonType: "object",
        required: ["xpTotal", "level"],
        properties: {
          xpTotal: { bsonType: ["int", "long", "double"], minimum: 0 },
          level: { bsonType: ["int", "long", "double"], minimum: 1 },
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
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
    },
  },
};