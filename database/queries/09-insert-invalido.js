


import { User, Flower, Obsequio, Garden } from "../schema/index.js";
import { ejecutar, titulo, obtenerUsuario } from "./_helpers.js";

async function intentar(nombre, accion, limpiar) {
  titulo(nombre);
  try {
    const resultado = await accion();
    console.log("ERROR: el documento SE INSERTÓ (los validadores no están aplicados). Se elimina.");
    await limpiar?.(resultado);
  } catch (error) {
    console.log("RECHAZADO");
    console.log(`Tipo:    ${error.name}${error.code ? ` (código ${error.code})` : ""}`);
    console.log(`Mensaje: ${error.message}`);
    const detalle = error.errInfo?.details?.schemaRulesNotSatisfied;
    if (detalle) console.log("Reglas incumplidas:", JSON.stringify(detalle, null, 2));
  }
}

await ejecutar(async () => {
  const user = await obtenerUsuario();
  const flor = await Flower.findOne().lean();
  if (!flor) throw new Error("No hay flores en el catálogo. Ejecuta el seed primero.");

  const baseObsequio = {
    ownerId: user._id,
    flower: {
      flowerId: flor._id,
      slug: flor.slug,
      name: flor.name,
      imageUrl: flor.imageUrl,
      badge: flor.badge,
    },
    message: "Para ti, con cariño",
    sender: { uid: null, name: "Pedro", avatarId: "avatar-1" },
    receivedAt: new Date(),
    isFavorite: false,
    location: "inventory",
  };
  const borrarObsequio = (r) => Obsequio.collection.deleteOne({ _id: r.insertedId });

  await intentar(
    '1. Mongoose: obsequio con location "balcon"',
    () => Obsequio.create({ ...baseObsequio, location: "balcon" })
  );

  await intentar(
    '2. Directo a la colección (sin Mongoose): location "balcon"',
    () => Obsequio.collection.insertOne({ ...baseObsequio, location: "balcon" }),
    borrarObsequio
  );

  await intentar(
    "3. Directo a la colección: fecha como texto en vez de date",
    () => Obsequio.collection.insertOne({ ...baseObsequio, receivedAt: "2026-10-10" }),
    borrarObsequio
  );

  await intentar(
    "4. Directo a la colección: casilla de jardín 13 (máximo 12)",
    () =>
      Garden.collection.insertOne({
        ownerId: user._id,
        slot: 13,
        obsequioId: user._id,
        plantedAt: new Date(),
      }),
    (r) => Garden.collection.deleteOne({ _id: r.insertedId })
  );

  await intentar(
    "5. Mongoose: usuario con nombre corto, correo inválido y nombre visible largo",
    () =>
      new User({
        username: "ab",
        email: "no-es-un-correo",
        passwordHash: "hash",
        displayName: "Nombre demasiado largo para el límite",
        terms: { version: "1.0", acceptedAt: new Date() },
      }).validate()
  );
});
