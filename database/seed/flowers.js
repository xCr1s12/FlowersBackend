const FLOWERS = [
  {
    slug: "rosa-roja",
    name: { es: "Rosa roja", en: "Red rose" },
    imageUrl: "/images/flowers/rosa-roja.webp",
    badge: "romance",
    order: 1,
    isActive: true,
  },
  {
    slug: "girasol",
    name: { es: "Girasol", en: "Sunflower" },
    imageUrl: "/images/flowers/girasol.webp",
    badge: "alegria",
    order: 2,
    isActive: true,
  },
  {
    slug: "tulipan",
    name: { es: "Tulipán", en: "Tulip" },
    imageUrl: "/images/flowers/tulipan.webp",
    badge: "amistad",
    order: 3,
    isActive: true,
  },
  {
    slug: "lavanda",
    name: { es: "Lavanda", en: "Lavender" },
    imageUrl: "/images/flowers/lavanda.webp",
    badge: "calma",
    order: 4,
    isActive: true,
  },
  {
    slug: "margarita",
    name: { es: "Margarita", en: "Daisy" },
    imageUrl: "/images/flowers/margarita.webp",
    badge: "pureza",
    order: 5,
    isActive: true,
  },
  {
    slug: "orquidea",
    name: { es: "Orquídea", en: "Orchid" },
    imageUrl: "/images/flowers/orquidea.webp",
    badge: "elegancia",
    order: 6,
    isActive: true,
  },
  {
    slug: "peonia",
    name: { es: "Peonía", en: "Peony" },
    imageUrl: "/images/flowers/peonia.webp",
    badge: "prosperidad",
    order: 7,
    isActive: true,
  },
  {
    slug: "lirio-blanco",
    name: { es: "Lirio blanco", en: "White lily" },
    imageUrl: "/images/flowers/lirio-blanco.webp",
    badge: "esperanza",
    order: 8,
    isActive: true,
  },
  {
    slug: "clavel",
    name: { es: "Clavel", en: "Carnation" },
    imageUrl: "/images/flowers/clavel.webp",
    badge: "gratitud",
    order: 9,
    isActive: true,
  },
  {
    slug: "jazmin",
    name: { es: "Jazmín", en: "Jasmine" },
    imageUrl: "/images/flowers/jazmin.webp",
    badge: "serenidad",
    order: 10,
    isActive: true,
  },
];

async function seedFlowers(db) {
  const collection = db.collection("flowers");
  const now = new Date();
  for (const flower of FLOWERS) {
    const { slug, ...doc } = flower;
    await collection.updateOne(
      { slug },
      { $set: { ...doc, createdAt: now, updatedAt: now } },
      { upsert: true }
    );
  }
  console.log(`Insertadas ${FLOWERS.length} flores de prueba`);
}

module.exports = { FLOWERS, seedFlowers };
