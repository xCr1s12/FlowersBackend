export const likeSchemaValidator = {
  $jsonSchema: {
    bsonType: "object",
    required: ["userId", "targetType", "targetId"],
    properties: {
      _id: { bsonType: "objectId" },
      userId: { bsonType: "objectId" },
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
