

import { Obsequio, Garden } from "../schema/index.js";
import { ejecutar, titulo, arg, fecha, obtenerUsuario } from "./_helpers.js";

await ejecutar(async () => {
  const user = await obtenerUsuario(arg(2));
  const ownerId = user._id;

  titulo("8a. $match + $group: obsequios del usuario por tipo de flor");
  const porFlor = await Obsequio.aggregate([
    { $match: { ownerId } },
    {
      $group: {
        _id: "$flower.slug",
        flor: { $first: "$flower.name.es" },
        total: { $sum: 1 },
        favoritos: { $sum: { $cond: ["$isFavorite", 1, 0] } },
        ultimoRecibido: { $max: "$receivedAt" },
      },
    },
    { $sort: { total: -1, _id: 1 } },
  ]);
  console.table(porFlor.map((r) => ({ ...r, ultimoRecibido: fecha(r.ultimoRecibido) })));

  titulo("8b. $lookup: jardín con los datos de cada obsequio plantado");
  const jardin = await Garden.aggregate([
    { $match: { ownerId } },
    {
      $lookup: {
        from: "obsequios",
        localField: "obsequioId",
        foreignField: "_id",
        as: "obsequio",
      },
    },
    { $unwind: "$obsequio" },
    {
      $project: {
        _id: 0,
        casilla: "$slot",
        flor: "$obsequio.flower.name.es",
        de: "$obsequio.sender.name",
        plantada: "$plantedAt",
      },
    },
    { $sort: { casilla: 1 } },
  ]);
  console.table(jardin.map((r) => ({ ...r, plantada: fecha(r.plantada) })));

  titulo("8c. $group global: remitentes que más regalos han enviado");
  const remitentes = await Obsequio.aggregate([
    {
      $group: {
        _id: "$sender.name",
        enviados: { $sum: 1 },
        destinatarios: { $addToSet: "$ownerId" },
      },
    },
    { $project: { _id: 0, remitente: "$_id", enviados: 1, destinatarios: { $size: "$destinatarios" } } },
    { $sort: { enviados: -1, remitente: 1 } },
    { $limit: 5 },
  ]);
  console.table(remitentes);
});
