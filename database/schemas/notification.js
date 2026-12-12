export const notificationSchemaValidator = {
  $jsonSchema: {
    bsonType: "object",
    required: ["type", "title", "body"],
    properties: {
      _id: { bsonType: "objectId" },
      scope: {
        bsonType: "string",
        enum: ["user", "global"],
      },
      recipientId: { bsonType: ["objectId", "null"] },
      type: {
        bsonType: "string",
        enum: [
          "new_message",
          "friend_request",
          "new_like",
          "system_announcement",
          "garden_activity",
        ],
      },
      title: { bsonType: "string" },
      body: { bsonType: "string" },
      metadata: { bsonType: "object" },
      readAt: { bsonType: ["date", "null"] },
      readBy: {
        bsonType: "array",
        items: { bsonType: "objectId" },
      },
      expiresAt: { bsonType: ["date", "null"] },
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
    },
    oneOf: [
      {
        properties: {
          scope: { enum: ["user"] },
          recipientId: { bsonType: "objectId" },
        },
        required: ["scope", "recipientId"],
      },
      {
        properties: {
          scope: { enum: ["global"] },
          recipientId: { bsonType: "null" },
        },
        required: ["scope", "recipientId"],
      },
    ],
  },
};
