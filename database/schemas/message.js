export const messageSchemaValidator = {
  $jsonSchema: {
    bsonType: "object",
    required: ["conversationId", "senderId", "text", "readBy"],
    properties: {
      _id: { bsonType: "objectId" },
      conversationId: { bsonType: "objectId" },
      senderId: { bsonType: "objectId" },
      text: { bsonType: "string", minLength: 1, maxLength: 2000 },
      readBy: {
        bsonType: "array",
        items: { bsonType: "objectId" },
      },
      isDeleted: { bsonType: "bool" },
      deletedAt: { bsonType: ["date", "null"] },
      deletedBy: { bsonType: ["objectId", "null"] },
      deletedFor: {
        bsonType: "array",
        uniqueItems: true,
        items: { bsonType: "objectId" },
      },
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
    },
  },
};
