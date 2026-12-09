import { Keepsake } from "../../src/models/keepsake.model.js";
import { printResult, runQuery } from "./helpers.js";

await runQuery(async () => {
  const summary = await Keepsake.aggregate([
    { $match: { userId: { $ne: null } } },
    {
      $group: {
        _id: "$flowerId",
        keepsakes: { $sum: 1 },
        favorites: { $sum: { $cond: ["$favorite", 1, 0] } },
      },
    },
    {
      $lookup: {
        from: "flowers",
        localField: "_id",
        foreignField: "_id",
        as: "flower",
      },
    },
    { $unwind: "$flower" },
    {
      $project: {
        _id: 0,
        slug: "$flower.slug",
        flowerName: "$flower.name",
        keepsakes: 1,
        favorites: 1,
      },
    },
    { $sort: { slug: 1 } },
  ]);
  printResult("Recuerdos y favoritos agrupados por flor:", summary);
});
