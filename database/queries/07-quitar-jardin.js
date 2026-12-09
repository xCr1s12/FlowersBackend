import { Keepsake } from "../../src/models/keepsake.model.js";
import { findDemoUser, printResult, runQuery } from "./helpers.js";

await runQuery(async () => {
  const user = await findDemoUser("gabriel.mendez");
  const keepsake = await Keepsake.findOne({
    userId: user._id,
    location: "garden",
  }).lean();
  if (!keepsake) {
    throw new Error("No hay recuerdos plantados para retirar. Ejecuta npm run seed primero.");
  }

  try {
    const removed = await Keepsake.findOneAndUpdate(
      { _id: keepsake._id, userId: user._id },
      { $set: { location: "inventory" }, $unset: { placement: "" } },
      { new: true },
    ).lean();
    printResult("Recuerdo retirado del jardín:", removed);
  } finally {
    await Keepsake.collection.updateOne(
      { _id: keepsake._id, userId: user._id },
      {
        $set: {
          location: keepsake.location,
          placement: keepsake.placement,
          updatedAt: keepsake.updatedAt,
        },
      },
    );
  }
});
