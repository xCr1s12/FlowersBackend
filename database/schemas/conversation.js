export const conversationSchemaValidator = {
  $jsonSchema: {
    bsonType: "object",
    required: ["participantIds", "participants", "participantKey", "lastMessage"],
    properties: {
      _id: { bsonType: "objectId" },
      participantIds: {
        bsonType: "array",
        minItems: 2,
        maxItems: 2,
        uniqueItems: true,
        items: { bsonType: "objectId" },
      },
      participants: {
        bsonType: "array",
        minItems: 2,
        maxItems: 2,
        items: {
          bsonType: "object",
          required: ["userId", "deletedBeforeTimestamp"],
          properties: {
            userId: { bsonType: "objectId" },
            deletedBeforeTimestamp: { bsonType: ["date", "null"] },
          },
        },
      },
      participantKey: {
        bsonType: "string",
        pattern: "^[a-fA-F0-9]{24}_[a-fA-F0-9]{24}$",
      },
      lastMessage: {
        bsonType: "object",
        required: ["senderId", "text", "sentAt"],
        properties: {
          messageId: { bsonType: ["objectId", "null"] },
          senderId: { bsonType: ["objectId", "null"] },
          text: { bsonType: "string", maxLength: 2000 },
          sentAt: { bsonType: ["date", "null"] },
          isDeleted: { bsonType: "bool" },
        },
      },
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
    },
  },
};
