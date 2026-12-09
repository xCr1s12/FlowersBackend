import { Keepsake } from "../../src/models/keepsake.model.js";
import { findDemoUser, printResult, runQuery } from "./helpers.js";

await runQuery(async () => {
  await Keepsake.init();
  const user = await findDemoUser();
  const explanation = await Keepsake.collection
    .find({ userId: user._id, location: "inventory" })
    .sort({ receivedAt: -1 })
    .explain("executionStats");

  printResult("Plan de ejecución del inventario:", explanation);
});
