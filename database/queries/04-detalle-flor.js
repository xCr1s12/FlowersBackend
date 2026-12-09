import { Keepsake } from "../../src/models/keepsake.model.js";
import { findDemoUser, printResult, runQuery } from "./helpers.js";

await runQuery(async () => {
  const user = await findDemoUser();
  const keepsake = await Keepsake.findOne({ userId: user._id })
    .sort({ receivedAt: 1 })
    .populate("flowerId")
    .lean();
  if (!keepsake) {
    throw new Error("El usuario no tiene recuerdos. Ejecuta npm run seed primero.");
  }

  printResult("Detalle del recuerdo y su flor:", keepsake);
});
