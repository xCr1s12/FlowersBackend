


import mongoose from "mongoose";
import { User, Obsequio, Garden, GARDEN_CAPACITY } from "../schema/index.js";
import { ejecutar, titulo, arg, obtenerUsuario } from "./_helpers.js";

async function estado(ownerId) {
  const user = await User.findById(ownerId).lean();
  const casillas = await Garden.find({ ownerId }).sort({ slot: 1 }).lean();
  return {
    "stats.inGarden": user.stats.inGarden,
    "casillas ocupadas": casillas.length,
    slots: casillas.map((c) => c.slot).join(", "),
  };
}

await ejecutar(async () => {
  const user = await obtenerUsuario(arg(2));
  const ownerId = user._id;

  const obsequio = arg(3)
    ? await Obsequio.findOne({ _id: arg(3), ownerId })
    : await Obsequio.findOne({ ownerId, location: "inventory" }).sort({ receivedAt: -1 });

  if (!obsequio) throw new Error("No hay un obsequio en el inventario para plantar.");
  if (obsequio.location === "garden") throw new Error("Ese obsequio ya está plantado.");

  
  const ocupadas = await Garden.distinct("slot", { ownerId });
  const slot = Array.from({ length: GARDEN_CAPACITY }, (_, i) => i + 1)
    .find((n) => !ocupadas.includes(n));
  if (!slot) throw new Error(`El jardín está lleno (${GARDEN_CAPACITY} / ${GARDEN_CAPACITY}).`);

  titulo(`Plantar "${obsequio.flower.name.es}" en la casilla ${slot}`);
  console.table([{ antes: "", ...(await estado(ownerId)) }]);

  const session = await mongoose.startSession();
  try {
    
    await session.withTransaction(async () => {
      await Garden.create([{ ownerId, slot, obsequioId: obsequio._id }], { session });
      await Obsequio.updateOne(
        { _id: obsequio._id },
        { $set: { location: "garden" } },
        { session }
      );
      const ajustesUsuario = { $inc: { "stats.inGarden": 1 } };
      if (obsequio.location === "home") ajustesUsuario.$set = { homeObsequioId: null };
      await User.updateOne({ _id: ownerId }, ajustesUsuario, { session });
    });
  } finally {
    await session.endSession();
  }

  titulo("Resultado");
  console.table([{ despues: "", ...(await estado(ownerId)) }]);
  const final = await Obsequio.findById(obsequio._id).lean();
  console.log(`Obsequio ${final._id} -> location: ${final.location}`);
});
