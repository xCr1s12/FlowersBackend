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
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
    },
  },
};
