export const floristSchemaValidator = {
  $jsonSchema: {
    bsonType: "object",
    required: ["authUid", "name", "nameLower", "passwordHash", "permissions"],
    properties: {
      _id: { bsonType: "objectId" },
      authUid: { bsonType: "string" },
      name: { bsonType: "string", minLength: 3, maxLength: 25 },
      nameLower: { bsonType: "string" },
      passwordHash: { bsonType: "string" },
      permissions: { enum: ["low", "mid", "high"] },
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
    },
  },
};