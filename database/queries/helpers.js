import mongoose from "mongoose";
import { connectDB, disconnectDB } from "../connection.js";
import { User } from "../../src/models/user.model.js";

export async function runQuery(operation) {
  await connectDB();
  try {
    await operation(mongoose.connection.db);
  } finally {
    await disconnectDB();
  }
}

export async function findDemoUser(username = "lucia.rios") {
  const user = await User.findOne({ usernameLower: username }).lean();
  if (!user) {
    throw new Error(
      `No existe el usuario de demostración '${username}'. Ejecuta npm run seed primero.`,
    );
  }
  return user;
}

export function printResult(label, value) {
  console.log(label);
  console.log(JSON.stringify(value, null, 2));
}
