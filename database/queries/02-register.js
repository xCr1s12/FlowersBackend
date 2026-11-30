import argon2 from "argon2";
import { User } from "../schema/index.js";
import { ejecutar, titulo, mostrar, DEFAULT_USERNAME, DEFAULT_PASSWORD } from "./_helpers.js";

const NUEVO = {
  username: "nuevo_jardinero",
  email: "nuevo.jardinero@example.com",
  displayName: "Nuevo",
};

async function sugerir(base) {
  const candidatos = [`${base}2`, `${base}26`, `${base}7`, `${base}_`];
  const ocupados = await User.distinct("usernameLower", {
    usernameLower: { $in: candidatos.map((c) => c.toLowerCase()) },
  });
  return candidatos.filter((c) => !ocupados.includes(c.toLowerCase())).slice(0, 2);
}

await ejecutar(async () => {
  titulo(`1. ¿Está libre "${DEFAULT_USERNAME}"?`);
  const ocupado = await User.exists({ usernameLower: DEFAULT_USERNAME });
  console.log(`Ocupado: ${Boolean(ocupado)}`);
  if (ocupado) {
    console.log("Este nombre ya está en uso");
    console.log("Prueba con:", await sugerir(DEFAULT_USERNAME));
  }

  titulo(`2. ¿Está libre "${NUEVO.username}"?`);
  
  await User.deleteOne({ usernameLower: NUEVO.username });
  console.log(`Ocupado: ${Boolean(await User.exists({ usernameLower: NUEVO.username }))}`);

  titulo("3. Crear la cuenta");
  const creado = await User.create({
    ...NUEVO,
    passwordHash: await argon2.hash(DEFAULT_PASSWORD), 
    terms: { version: "1.0", acceptedAt: new Date() },
  });
  mostrar(creado.toJSON());

  titulo("4. Intentar crear el mismo usuario otra vez");
  try {
    await User.create({
      ...NUEVO,
      passwordHash: await argon2.hash(DEFAULT_PASSWORD),
      terms: { version: "1.0", acceptedAt: new Date() },
    });
    console.log("ERROR: se creó un duplicado");
  } catch (error) {
    console.log("Rechazado por el índice único");
    console.log(`Código: ${error.code} | Campo: ${JSON.stringify(error.keyPattern)}`);
  }
});