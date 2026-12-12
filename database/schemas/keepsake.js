export const keepsakeSchemaValidator = {
  $jsonSchema: {
    bsonType: "object",
    required: ["flowerId", "titleSnapshot", "location"],
    properties: {
      _id: { bsonType: "objectId" },
      userId: { bsonType: ["objectId", "null"] },
      flowerId: { bsonType: "objectId" },
      titleSnapshot: { bsonType: "string", minLength: 1, maxLength: 50 },
      location: {
        bsonType: "string",
        enum: ["inventory", "home", "garden"],
      },
      placement: {
        bsonType: ["object", "null"],
        properties: {
          slot: { bsonType: ["number", "null"], minimum: 1, maximum: 8 },
          placedAt: { bsonType: ["date", "null"] },
        },
      },
      favorite: { bsonType: "bool" },
      growthStage: {
        bsonType: "number",
        enum: [1, 2, 3, 4, 5, 6, 7, 8],
      },
      receivedAt: { bsonType: ["date", "null"] },
      claimToken: { bsonType: "string", minLength: 16, maxLength: 64 },
      claimExpiresAt: { bsonType: "date" },
      message: { bsonType: "string", maxLength: 300 },
      sender: {
        bsonType: "object",
        properties: {
          uid: { bsonType: ["string", "null"] },
          displayName: {
            bsonType: ["string", "null"],
            maxLength: 60,
          },
          avatarId: { bsonType: "number", minimum: 1, maximum: 6 },
          avatarPath: { bsonType: ["string", "null"] },
        },
      },
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
    },

    allOf: [
      {
        oneOf: [
          {
            properties: {
              userId: { bsonType: "null" },
              receivedAt: { bsonType: "null" },
              claimToken: { bsonType: "string" },
            },
            required: ["userId", "receivedAt", "claimToken"],
          },
          {
            properties: {
              userId: { bsonType: "objectId" },
              receivedAt: { bsonType: "date" },
            },
            required: ["userId", "receivedAt"],
          },
        ],
      },

      {
        oneOf: [
          {
            properties: {
              location: { enum: ["inventory"] },
              placement: { bsonType: "null" }, // o ausente
            },
          },
          {
            properties: {
              location: { enum: ["home"] },
              placement: {
                bsonType: "object",
                properties: { slot: { bsonType: "null" } },
              },
            },
            required: ["placement"],
          },
          {
            properties: {
              location: { enum: ["garden"] },
              placement: {
                bsonType: "object",
                properties: {
                  slot: { bsonType: "number", minimum: 1, maximum: 8 },
                },
                required: ["slot"],
              },
            },
            required: ["placement"],
          },
        ],
      },
    ],
  },
};