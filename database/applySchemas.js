import "dotenv/config";
import mongoose from "mongoose";
import { connectDB, disconnectDB } from "./connection.js";
import { ensureDatabaseSchemas } from "./ensureSchemas.js";

async function applySchemas() {
  await connectDB();
  try {
    await ensureDatabaseSchemas(mongoose.connection.db);
  } finally {
    await disconnectDB();
  }
}

applySchemas().catch(async (err) => {
  console.error("Error aplicando esquemas:", err);
  await disconnectDB().catch(() => {});
  process.exit(1);
});