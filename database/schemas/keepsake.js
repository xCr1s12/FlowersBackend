export const keepsakeSchemaValidator = {
  $jsonSchema: {
    bsonType: "object",
    required: ["userId", "flowerId", "titleSnapshot", "location", "receivedAt"],
    properties: {
      _id: { bsonType: "objectId" },
      userId: { bsonType: "objectId" },
      flowerId: { bsonType: "objectId" },
      titleSnapshot: { bsonType: "string" },
      location: {
        bsonType: "string",
        enum: ["inventory", "home", "garden"],
      },
      placement: {
        bsonType: ["object", "null"],
        properties: {
          slot: { bsonType: ["int", "long", "double", "null"] },
          placedAt: { bsonType: ["date", "null"] },
        },
      },
      favorite: { bsonType: "bool" },
      receivedAt: { bsonType: "date" },
      message: { bsonType: "string" },
      sender: {
        bsonType: "object",
        properties: {
          uid: { bsonType: ["string", "null"] },
          displayName: { bsonType: ["string", "null"] },
          avatarPath: { bsonType: ["string", "null"] },
        },
      },
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
    },
  },
};