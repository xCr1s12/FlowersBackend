

import { Obsequio } from "../schema/index.js";
import { ejecutar, titulo, arg, obtenerUsuario } from "./_helpers.js";

await ejecutar(async () => {
  const user = await obtenerUsuario(arg(2));
  const filtro = arg(3)
    ? { _id: arg(3), ownerId: user._id }
    : { ownerId: user._id };

  const antes = await Obsequio.findOne(filtro).sort({ receivedAt: -1 }).lean();
  if (!antes) throw new Error("No se encontró el obsequio.");

  titulo("Antes");
  console.log(`${antes.flower.name.es} (${antes._id}) -> isFavorite: ${antes.isFavorite}`);

  titulo("updateOne: alternar isFavorite");
  
  const r = await Obsequio.updateOne(
    { _id: antes._id, ownerId: user._id },
    { $set: { isFavorite: !antes.isFavorite } }
  );
  console.log(`Coincidencias: ${r.matchedCount} | Modificados: ${r.modifiedCount}`);

  const despues = await Obsequio.findById(antes._id).lean();
  titulo("Después");
  console.log(`${despues.flower.name.es} (${despues._id}) -> isFavorite: ${despues.isFavorite}`);
  console.log("(Ejecútalo otra vez para volver al valor anterior)");
});
