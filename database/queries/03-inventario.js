import { Keepsake } from "../../src/models/keepsake.model.js";
import { findDemoUser, printResult, runQuery } from "./helpers.js";

await runQuery(async () => {
  const user = await findDemoUser();
  const inventory = await Keepsake.find({
    userId: user._id,
    location: "inventory",
  })
    .sort({ receivedAt: -1 })
    .populate("flowerId", "slug name accentColor")
    .lean();

  printResult(`Inventario de ${user.username}:`, inventory);
});
