import { Keepsake } from "../../src/models/keepsake.model.js";
import { findDemoUser, printResult, runQuery } from "./helpers.js";

await runQuery(async () => {
  const user = await findDemoUser();
  const keepsake = await Keepsake.findOne({ userId: user._id }).lean();
  if (!keepsake) {
    throw new Error("El usuario no tiene recuerdos. Ejecuta npm run seed primero.");
  }

  try {
    const updated = await Keepsake.findOneAndUpdate(
      { _id: keepsake._id, userId: user._id },
      { $set: { favorite: !keepsake.favorite } },
      { new: true },
    ).lean();
    printResult("Favorito actualizado:", updated);
  } finally {
    await Keepsake.collection.updateOne(
      { _id: keepsake._id, userId: user._id },
      {
        $set: {
          favorite: keepsake.favorite,
          updatedAt: keepsake.updatedAt,
        },
      },
    );
  }
});
