import mongoose from "mongoose";
import { printResult, runQuery } from "./helpers.js";

await runQuery(async (db) => {
  const document = {
    _id: new mongoose.Types.ObjectId("64f400000000000000000001"),
    titleSnapshot: "",
    location: "invalid",
  };

  try {
    await db.collection("keepsakes").insertOne(document);
  } catch (error) {
    if (error.code !== 121) throw error;
    printResult("MongoDB rechazó el documento por el validador:", {
      code: error.code,
      message: error.message,
    });
    return;
  }

  await db.collection("keepsakes").deleteOne({ _id: document._id });
  throw new Error(
    "MongoDB aceptó el documento inválido. Ejecuta npm run seed para aplicar los validadores.",
  );
});
