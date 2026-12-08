export const usernameSchemaValidator = {
  $jsonSchema: {
    bsonType: "object",
    required: ["_id", "uid", "createdAt"],
    properties: {
      _id: { bsonType: "string" },
      uid: { bsonType: "string" },
      createdAt: { bsonType: "date" },
    },
  },
};