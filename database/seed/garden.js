const { OBSEQUIO_IDS } = require("./obsequios.js");
const { Types: { ObjectId } } = require("mongoose");

const GARDEN_IDS = [
  new ObjectId("660000000000000000000001"),
  new ObjectId("660000000000000000000002"),
  new ObjectId("660000000000000000000003"),
  new ObjectId("660000000000000000000004"),
  new ObjectId("660000000000000000000005"),
  new ObjectId("660000000000000000000006"),
  new ObjectId("660000000000000000000007"),
  new ObjectId("660000000000000000000008"),
  new ObjectId("660000000000000000000009"),
  new ObjectId("66000000000000000000000a"),
];

async function seedGarden(db) {
  const collection = db.collection("gardens");
  const gifts = await db
    .collection("obsequios")
    .find({ _id: { $in: OBSEQUIO_IDS } })
    .toArray();
  const giftsById = new Map(gifts.map((gift) => [gift._id.toString(), gift]));
  const now = new Date();
  const desiredGardens = [];

  for (const [index, obsequioId] of OBSEQUIO_IDS.entries()) {
    const gift = giftsById.get(obsequioId.toString());
    if (!gift) throw new Error(`No se encontró el obsequio ${obsequioId}`);

    desiredGardens.push({
      _id: GARDEN_IDS[index],
      ownerId: gift.ownerId,
      slot: index + 1,
      obsequioId,
      plantedAt: new Date(now.getTime() - (index + 1) * 86_400_000),
      createdAt: now,
      updatedAt: now,
    });
  }

  const ownerIds = [...new Set(desiredGardens.map((garden) => garden.ownerId.toString()))]
    .map((id) => desiredGardens.find((garden) => garden.ownerId.toString() === id).ownerId);

  await collection.deleteMany({
    $or: [
      { _id: { $in: GARDEN_IDS } },
      { obsequioId: { $in: OBSEQUIO_IDS } },
      { ownerId: { $in: ownerIds } },
    ],
  });
  await collection.insertMany(desiredGardens);
  console.log(`Insertadas ${OBSEQUIO_IDS.length} flores en jardines de prueba`);
}

module.exports = { GARDEN_IDS, seedGarden };
