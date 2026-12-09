import argon2 from "argon2";
import { User } from "../../src/models/user.model.js";
import { printResult, runQuery } from "./helpers.js";

await runQuery(async () => {
  const user = await User.findOne({ usernameLower: "lucia.rios" })
    .select("+passwordHash")
    .lean();
  if (!user) {
    throw new Error("No existe el usuario de demostración. Ejecuta npm run seed primero.");
  }

  const validPassword = await argon2.verify(
    user.passwordHash,
    process.env.SEED_DEMO_PASSWORD ?? "Flowers123!",
  );
  if (!validPassword) {
    throw new Error("La contraseña de demostración no coincide con el seed actual.");
  }

  const { passwordHash, ...safeUser } = user;
  printResult("Inicio de sesión de demostración validado:", safeUser);
});
