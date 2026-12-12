import { userSchemaValidator } from "./schemas/user.js";
import { usernameSchemaValidator } from "./schemas/username.js";
import { flowerSchemaValidator } from "./schemas/flower.js";
import { keepsakeSchemaValidator } from "./schemas/keepsake.js";
import { friendshipSchemaValidator } from "./schemas/friendship.js";
import { likeSchemaValidator } from "./schemas/like.js";
import { conversationSchemaValidator } from "./schemas/conversation.js";
import { messageSchemaValidator } from "./schemas/message.js";
import { notificationSchemaValidator } from "./schemas/notification.js";
import { pushTokenSchemaValidator } from "./schemas/push-token.js";
import { floristSchemaValidator } from "./schemas/florist.js";
import { XP_PER_LEVEL } from "../src/utils/progress.js";

const collections = [
  { name: "users", validator: userSchemaValidator },
  { name: "florists", validator: floristSchemaValidator },
  { name: "usernames", validator: usernameSchemaValidator },
  { name: "flowers", validator: flowerSchemaValidator },
  { name: "keepsakes", validator: keepsakeSchemaValidator },
  { name: "friendships", validator: friendshipSchemaValidator },
  { name: "likes", validator: likeSchemaValidator },
  { name: "conversations", validator: conversationSchemaValidator },
  { name: "messages", validator: messageSchemaValidator },
  { name: "notifications", validator: notificationSchemaValidator },
  { name: "pushTokens", validator: pushTokenSchemaValidator },
];

export async function ensureDatabaseSchemas(db) {
  if (!db) {
    throw new Error("La conexión de MongoDB no tiene una base de datos activa");
  }

  for (const { name, validator } of collections) {
    const exists = await db.listCollections({ name }).hasNext();

    if (!exists) {
      await db.createCollection(name, { validator });
      console.log(`Colección '${name}' creada con validador.`);
    } else {
      if (name === "conversations") {
        await db.collection(name).updateMany(
          {
            $or: [
              { participants: { $exists: false } },
              { participants: { $eq: [] } },
            ],
          },
          [
            {
              $set: {
                participants: {
                  $map: {
                    input: "$participantIds",
                    as: "userId",
                    in: {
                      userId: "$$userId",
                      deletedBeforeTimestamp: null,
                    },
                  },
                },
              },
            },
          ],
        );
      }

      if (name === "users") {
        await db.collection(name).updateMany({}, [
          {
            $set: {
              "progress.xpTotal": { $ifNull: ["$progress.xpTotal", 0] },
              "progress.level": {
                $add: [
                  {
                    $floor: {
                      $divide: [
                        { $ifNull: ["$progress.xpTotal", 0] },
                        XP_PER_LEVEL,
                      ],
                    },
                  },
                  1,
                ],
              },
            },
          },
        ]);
      }

      await db.command({ collMod: name, validator });
      console.log(`Validador actualizado en colección '${name}'.`);
    }
  }
}
