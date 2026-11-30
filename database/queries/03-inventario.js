

import { Obsequio } from "../schema/index.js";
import { ejecutar, titulo, arg, fila, obtenerUsuario } from "./_helpers.js";

await ejecutar(async () => {
  const user = await obtenerUsuario(arg(2));
  const ownerId = user._id;
  console.log(`Inventario de ${user.username}`);

  titulo("Todas (orden alfabético por flor)");
  const todas = await Obsequio.find({ ownerId })
    .sort({ "flower.name.es": 1, receivedAt: -1 })
    .lean();
  console.log(`Total: ${todas.length}`);
  console.table(todas.map(fila));

  titulo("Recientes (los 5 últimos recibidos)");
  const recientes = await Obsequio.find({ ownerId })
    .sort({ receivedAt: -1 })
    .limit(5)
    .lean();
  console.table(recientes.map(fila));

  titulo("Favoritos");
  const favoritos = await Obsequio.find({ ownerId, isFavorite: true })
    .sort({ receivedAt: -1 })
    .lean();
  console.log(`Total: ${favoritos.length}`);
  console.table(favoritos.map(fila));
});
