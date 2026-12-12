export const friendshipSchemaValidator = {
  $jsonSchema: {
    bsonType: "object",
    required: ["requesterId", "recipientId", "pairKey", "status"],
    properties: {
      _id: { bsonType: "objectId" },
      requesterId: { bsonType: "objectId" },
      recipientId: { bsonType: "objectId" },
      pairKey: {
        bsonType: "string",
        pattern: "^[a-fA-F0-9]{24}_[a-fA-F0-9]{24}$",
      },
      status: {
        bsonType: "string",
        enum: ["pending", "accepted", "blocked"],
      },
      blockedBy: { bsonType: ["objectId", "null"] },
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
    },
  },
};
