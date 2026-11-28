const argon2 = require("argon2");

const USERS = [
  { username: "lucia.rios", email: "lucia.rios@example.com", displayName: "Lucía", bio: "Cultivo flores y buenos momentos." },
  { username: "mateo.silva", email: "mateo.silva@example.com", displayName: "Mateo", bio: "Un jardín para cada estación." },
  { username: "ines.castro", email: "ines.castro@example.com", displayName: "Inés", bio: "Fan de los tulipanes y el café." },
  { username: "diego.mora", email: "diego.mora@example.com", displayName: "Diego", bio: "Aprendiendo a cuidar lavanda." },
  { username: "sofia.vega", email: "sofia.vega@example.com", displayName: "Sofía", bio: "Las margaritas alegran mis días." },
  { username: "nicolas.leon", email: "nicolas.leon@example.com", displayName: "Nicolás", bio: "Colecciono recuerdos especiales." },
  { username: "valentina.paz", email: "valentina.paz@example.com", displayName: "Valentina", bio: "Mi rincón favorito es el jardín." },
  { username: "tomas.rey", email: "tomas.rey@example.com", displayName: "Tomás", bio: "Siempre hay espacio para otra flor." },
  { username: "camila.luna", email: "camila.luna@example.com", displayName: "Camila", bio: "Regalar flores es regalar cariño." },
  { username: "gabriel.flores", email: "gabriel.flores@example.com", displayName: "Gabriel", bio: "Disfruto ver crecer cada planta." },
];

async function seedUsers(db) {
  const collection = db.collection("users");
  const passwordHash = await argon2.hash("Flor-Test-2026!", {
    type: argon2.argon2id,
  });
  const now = new Date();
  const existingUsers = await collection
    .find({ usernameLower: { $in: USERS.map(({ username }) => username.toLowerCase()) } })
    .toArray();
  const userIdsByUsername = new Map(
    existingUsers.map((user) => [user.usernameLower, user._id])
  );
  const seededObsequios = await db
    .collection("obsequios")
    .find({ ownerId: { $in: [...userIdsByUsername.values()] } })
    .toArray();
  const seededGarden = await db
    .collection("gardens")
    .find({ ownerId: { $in: [...userIdsByUsername.values()] } })
    .toArray();

  for (const [index, user] of USERS.entries()) {
    const usernameLower = user.username.toLowerCase();
    const userId = userIdsByUsername.get(usernameLower);
    const gifts = userId
      ? seededObsequios.filter((gift) => gift.ownerId.equals(userId))
      : [];
    const gardenEntries = userId
      ? seededGarden.filter((entry) => entry.ownerId.equals(userId))
      : [];
    const { username, ...userFields } = user;
    const doc = {
      ...userFields,
      username,
      usernameLower,
      emailVerified: index % 2 === 0,
      passwordHash,
      avatarId: `avatar-${(index % 5) + 1}`,
      level: 1 + Math.floor(index / 3),
      xp: index * 35,
      homeObsequioId: gifts.find((gift) => gift.location === "home")?._id ?? null,
      stats: {
        memories: gifts.length,
        inGarden: gardenEntries.length,
      },
      settings: {
        notifications: index % 2 === 0,
        sounds: true,
        ambientMusic: index % 2 !== 0,
        language: index % 3 === 0 ? "en" : "es",
      },
      terms: {
        version: "1.0",
        acceptedAt: new Date(now.getTime() - (index + 1) * 86_400_000),
      },
      lastLoginAt: index % 3 === 0 ? null : new Date(now.getTime() - index * 3_600_000),
      createdAt: now,
      updatedAt: now,
    };

    await collection.updateOne(
      { usernameLower },
      { $set: doc },
      { upsert: true }
    );
  }
  console.log(`Insertados ${USERS.length} usuarios de prueba (contraseña: Flor-Test-2026!)`);
}

async function syncUserGiftStats(db) {
  const usernames = USERS.map(({ username }) => username.toLowerCase());
  const users = await db
    .collection("users")
    .find({ usernameLower: { $in: usernames } })
    .toArray();
  const userIds = users.map(({ _id }) => _id);
  const [gifts, gardenEntries] = await Promise.all([
    db.collection("obsequios").find({ ownerId: { $in: userIds } }).toArray(),
    db.collection("gardens").find({ ownerId: { $in: userIds } }).toArray(),
  ]);
  const now = new Date();

  for (const user of users) {
    const userGifts = gifts.filter((gift) => gift.ownerId.equals(user._id));
    const userGardenEntries = gardenEntries.filter((entry) =>
      entry.ownerId.equals(user._id)
    );
    await db.collection("users").updateOne(
      { usernameLower: user.usernameLower },
      {
        $set: {
          homeObsequioId:
            userGifts.find((gift) => gift.location === "home")?._id ?? null,
          stats: {
            memories: userGifts.length,
            inGarden: userGardenEntries.length,
          },
          updatedAt: now,
        },
      },
      { upsert: true }
    );
  }
}

module.exports = { USERS, seedUsers, syncUserGiftStats };
