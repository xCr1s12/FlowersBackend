import { Keepsake } from "../../src/models/keepsake.model.js";
import { findDemoUser, printResult, runQuery } from "./helpers.js";

await runQuery(async () => {
  const user = await findDemoUser();
  const keepsake = await Keepsake.findOne({
    userId: user._id,
    location: "inventory",
  }).lean();
  if (!keepsake) {
    throw new Error("No hay recuerdos en inventario para plantar. Ejecuta npm run seed primero.");
  }

  const occupiedSlots = await Keepsake.distinct("placement.slot", {
    userId: user._id,
    location: "garden",
  });
  const slot = Array.from({ length: 8 }, (_, index) => index + 1).find(
    (candidate) => !occupiedSlots.includes(candidate),
  );
  if (slot === undefined) {
    throw new Error("El jardín no tiene casillas disponibles para esta consulta.");
  }
  try {
    const planted = await Keepsake.findOneAndUpdate(
      { _id: keepsake._id, userId: user._id },
      {
        $set: {
          location: "garden",
          placement: { slot, placedAt: new Date() },
        },
      },
      { new: true },
    ).lean();
    printResult("Recuerdo plantado:", planted);
  } finally {
    await Keepsake.collection.updateOne(
      { _id: keepsake._id, userId: user._id },
      {
        $set: { location: keepsake.location, updatedAt: keepsake.updatedAt },
        $unset: { placement: "" },
      },
    );
  }
});
