export const pushTokenSchemaValidator = {
  $jsonSchema: {
    bsonType: "object",
    required: ["userId", "token", "platform", "createdAt", "updatedAt"],
    properties: {
      _id: { bsonType: "objectId" },
      userId: { bsonType: "objectId" },
      token: { bsonType: "string" },
      platform: { enum: ["android", "ios", "web"] },
      projectId: { bsonType: ["string", "null"], maxLength: 128 },
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
    },
  },
};
