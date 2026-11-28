const { Types: { ObjectId } } = require("mongoose");
const { FLOWERS } = require("./flowers.js");

const OBSEQUIO_IDS = [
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

const USERNAMES = [
  "lucia.rios",
  "mateo.silva",
  "ines.castro",
  "diego.mora",
  "sofia.vega",
  "nicolas.leon",
  "valentina.paz",
  "tomas.rey",
  "camila.luna",
  "gabriel.flores",
];

const SENDER_NAMES = [
  "Clara Méndez",
  "Julián Torres",
  "Elena Fuentes",
  "Rafael Ortiz",
  "Marina Soler",
  "Andrés Vidal",
  "Paula Núñez",
  "Sergio Campos",
  "Teresa Gil",
  "Daniela Cruz",
];

async function seedObsequios(db) {
  const collection = db.collection("obsequios");
  const users = await db
    .collection("users")
    .find({ usernameLower: { $in: USERNAMES } })
    .toArray();
  const usersByUsername = new Map(users.map((user) => [user.usernameLower, user]));
  const flowers = await db
    .collection("flowers")
    .find({ slug: { $in: FLOWERS.map(({ slug }) => slug) } })
    .toArray();
  const flowersBySlug = new Map(flowers.map((flower) => [flower.slug, flower]));
  const now = new Date();
  for (const [index, _id] of OBSEQUIO_IDS.entries()) {
    const user = usersByUsername.get(USERNAMES[index]);
    const flower = flowersBySlug.get(FLOWERS[index].slug);
    if (!user || !flower) {
      throw new Error(`No se encontró el usuario o la flor para el obsequio ${index + 1}`);
    }

    const doc = {
      ownerId: user._id,
      flower: {
        flowerId: flower._id,
        slug: flower.slug,
        name: flower.name,
        imageUrl: flower.imageUrl,
        badge: flower.badge,
      },
      message: [
        "Que esta flor te recuerde cuánto te aprecio.",
        "Un pequeño detalle para alegrar tu día.",
        "Gracias por compartir tantos momentos.",
        "Que nunca falte color en tu jardín.",
        "Con cariño, para alguien especial.",
        "Un recuerdo bonito para guardar siempre.",
        "Ojalá esta flor te saque una sonrisa.",
        "Para celebrar todo lo bueno que viene.",
        "Gracias por estar cerca en cada estación.",
        "Que crezca junto a tus mejores recuerdos.",
      ][index],
      sender: {
        uid: null,
        name: SENDER_NAMES[index],
        avatarId: `avatar-${(index % 5) + 1}`,
      },
      receivedAt: new Date(now.getTime() - (index + 1) * 86_400_000),
      isFavorite: index % 3 === 0,
      location: "garden",
      createdAt: now,
      updatedAt: now,
    };
    await collection.updateOne({ _id }, { $set: doc }, { upsert: true });
  }
  console.log(`Insertados ${OBSEQUIO_IDS.length} obsequios de prueba`);
}

module.exports = { OBSEQUIO_IDS, seedObsequios };
