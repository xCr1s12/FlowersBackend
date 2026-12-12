export const likeSchemaValidator = {
  $jsonSchema: {
    bsonType: "object",
    required: ["userId", "actorUsername", "targetType", "targetId"],
    properties: {
      _id: { bsonType: "objectId" },
      userId: { bsonType: "objectId" },
      actorUsername: { bsonType: "string" },
      targetType: {
        bsonType: "string",
        enum: ["garden", "keepsake", "user"],
      },
      targetId: { bsonType: "objectId" },
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
    },
  },
};
