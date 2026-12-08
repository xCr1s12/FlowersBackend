export const userSchemaValidator = {
  $jsonSchema: {
    bsonType: "object",
    required: ["authUid", "username", "usernameLower", "preferences", "progress"],
    properties: {
      _id: { bsonType: "objectId" },
      authUid: { bsonType: "string" },
      username: { bsonType: "string" },
      usernameLower: { bsonType: "string" },
      email: { bsonType: ["string", "null"] },
      profileDescription: { bsonType: ["string", "null"] },
      avatarId: { bsonType: ["int", "long", "double"] },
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
        required: ["xpTotal"],
        properties: {
          xpTotal: { bsonType: ["int", "long", "double"] },
        },
      },
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
    },
  },
};