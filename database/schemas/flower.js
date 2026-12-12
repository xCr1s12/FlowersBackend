export const flowerSchemaValidator = {
  $jsonSchema: {
    bsonType: "object",
    required: [
      "slug",
      "name",
      "nameLower",
      "accentColor",
      "assetVersion",
      "imageResizeMode",
      "active",
    ],
    properties: {
      _id: { bsonType: "objectId" },
      slug: { bsonType: "string" },
      name: { bsonType: "string" },
      nameLower: { bsonType: "string" },
      accentColor: { bsonType: "string" },
      imagePath: { bsonType: ["string", "null"] },
      spritePath: { bsonType: ["string", "null"] },
      growthSpritePath: { bsonType: ["string", "null"] },
      imageUrl: { bsonType: ["string", "null"] },
      spriteUrl: { bsonType: ["string", "null"] },
      growthSpriteUrl: { bsonType: ["string", "null"] },
      assetVersion: { bsonType: ["int", "long", "double"] },
      imageResizeMode: {
        enum: ["cover", "contain", "stretch", "center", "repeat"],
      },
      active: { bsonType: "bool" },
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
    },
  },
};