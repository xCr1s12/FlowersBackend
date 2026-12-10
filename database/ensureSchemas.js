import { userSchemaValidator } from "./schemas/user.js";
import { usernameSchemaValidator } from "./schemas/username.js";
import { flowerSchemaValidator } from "./schemas/flower.js";
import { keepsakeSchemaValidator } from "./schemas/keepsake.js";
import { floristSchemaValidator } from "./schemas/florist.js";

const collections = [
  { name: "users", validator: userSchemaValidator },
  { name: "florists", validator: floristSchemaValidator },
  { name: "usernames", validator: usernameSchemaValidator },
  { name: "flowers", validator: flowerSchemaValidator },
  { name: "keepsakes", validator: keepsakeSchemaValidator },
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
      await db.command({ collMod: name, validator });
      console.log(`Validador actualizado en colección '${name}'.`);
    }
  }
}
