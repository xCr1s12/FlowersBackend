

import { Obsequio } from "../schema/index.js";
import { ejecutar, titulo, mostrar, arg, fecha, obtenerUsuario } from "./_helpers.js";

await ejecutar(async () => {
  const user = await obtenerUsuario(arg(2));

  
  const id = arg(3) ?? (await Obsequio.findOne({ ownerId: user._id }).sort({ receivedAt: -1 }))?._id;
  if (!id) throw new Error("El usuario no tiene obsequios.");

  titulo(`Obsequio.findById(${id})`);
  const obsequio = await Obsequio.findById(id).lean();
  if (!obsequio) throw new Error("No existe un obsequio con ese id.");

  titulo("Frente de la tarjeta");
  console.log(`Flor:      ${obsequio.flower.name.es}`);
  console.log(`Obtenida:  ${fecha(obsequio.receivedAt)}`);

  titulo("Reverso de la tarjeta");
  console.log(`Mensaje:   ${obsequio.message}`);
  console.log(`De:        ${obsequio.sender.name}`);

  titulo("Botones: ubicación y favorito");
  console.log(`Ubicación actual: ${obsequio.location} | Favorito: ${obsequio.isFavorite}`);

  titulo("Documento completo");
  mostrar(obsequio);
});
