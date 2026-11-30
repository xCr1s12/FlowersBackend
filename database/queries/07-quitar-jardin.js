


import mongoose from "mongoose";
import { User, Obsequio, Garden } from "../schema/index.js";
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

  const filtro = arg(3) ? { ownerId, slot: Number(arg(3)) } : { ownerId };
  const casilla = await Garden.findOne(filtro).sort({ plantedAt: -1 });
  if (!casilla) throw new Error("No hay una flor plantada en esa casilla.");

  titulo(`Quitar la casilla ${casilla.slot} del jardín`);
  console.table([{ antes: "", ...(await estado(ownerId)) }]);

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await Garden.deleteOne({ _id: casilla._id }, { session });
      await Obsequio.updateOne(
        { _id: casilla.obsequioId },
        { $set: { location: "inventory" } },
        { session }
      );
      await User.updateOne({ _id: ownerId }, { $inc: { "stats.inGarden": -1 } }, { session });
    });
  } finally {
    await session.endSession();
  }

  titulo("Resultado");
  console.table([{ despues: "", ...(await estado(ownerId)) }]);
  const o = await Obsequio.findById(casilla.obsequioId).lean();
  console.log(`Obsequio ${o._id} -> location: ${o.location}`);
});
