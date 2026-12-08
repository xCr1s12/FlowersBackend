import "dotenv/config";
import mongoose from "mongoose";
import { connectDB, disconnectDB } from "./connection.js";
import { userSchemaValidator } from "./schemas/user.js";
import { usernameSchemaValidator } from "./schemas/username.js";
import { flowerSchemaValidator } from "./schemas/flower.js";
import { keepsakeSchemaValidator } from "./schemas/keepsake.js";

const collections = [
  { name: "users", validator: userSchemaValidator },
  { name: "usernames", validator: usernameSchemaValidator },
  { name: "flowers", validator: flowerSchemaValidator },
  { name: "keepsakes", validator: keepsakeSchemaValidator },
];

async function applySchemas() {
  await connectDB();
  const db = mongoose.connection.db;

  for (const { name, validator } of collections) {
    const exists = await db.listCollections({ name }).hasNext();

    if (!exists) {
      await db.createCollection(name, { validator });
      console.log(`Colección '${name}' creada con validador.`);
    } else {
      await db.command({
        collMod: name,
        validator,
      });
      console.log(`Validador actualizado en colección '${name}'.`);
    }
  }

  await disconnectDB();
}

applySchemas().catch(async (err) => {
  console.error("Error aplicando esquemas:", err);
  await disconnectDB().catch(() => {});
  process.exit(1);
});