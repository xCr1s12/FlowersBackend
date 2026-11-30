



import mongoose from "mongoose";
import { Obsequio } from "../schema/index.js";
import { ejecutar, titulo, obtenerUsuario, DEFAULT_USERNAME } from "./_helpers.js";

const MARCA = "__volumen__";
const volumen = Number(
  (process.argv.find((a) => a.startsWith("--volumen=")) ?? "").split("=")[1]
) || 0;
const username =
  process.argv.slice(2).find((a) => !a.startsWith("--")) ?? DEFAULT_USERNAME;


const CASOS = [
  {
    nombre: "Recientes",
    indice: { ownerId: 1, receivedAt: -1 },
    consulta: (ownerId) => Obsequio.find({ ownerId }).sort({ receivedAt: -1 }).limit(5),
  },
  {
    nombre: "Favoritos",
    indice: { ownerId: 1, isFavorite: 1, receivedAt: -1 },
    consulta: (ownerId) =>
      Obsequio.find({ ownerId, isFavorite: true }).sort({ receivedAt: -1 }),
  },
];


function etapas(nodo, lista = []) {
  if (!nodo) return lista;
  if (nodo.stage) lista.push(nodo.stage);
  etapas(nodo.queryPlan, lista);
  etapas(nodo.inputStage, lista);
  (nodo.inputStages ?? []).forEach((n) => etapas(n, lista));
  return lista;
}

async function medir(consulta) {
  let e = await consulta.explain("executionStats");
  if (Array.isArray(e)) e = e[0];
  const s = e.executionStats;
  return {
    plan: etapas(e.queryPlanner.winningPlan).join(" > "),
    "docs examinados": s.totalDocsExamined,
    "claves examinadas": s.totalKeysExamined,
    devueltos: s.nReturned,
    "ms": s.executionTimeMillis,
  };
}

await ejecutar(async () => {
  const user = await obtenerUsuario(username);
  const ownerId = user._id;

  
  await Obsequio.deleteMany({ "sender.name": MARCA });

  try {
    
    await Obsequio.collection.dropIndexes();

    if (volumen > 0) {
      const plantilla = await Obsequio.findOne({ ownerId }).lean();
      if (!plantilla) throw new Error("El usuario no tiene obsequios para usar de plantilla.");
      const ajenos = Array.from({ length: 50 }, () => new mongoose.Types.ObjectId());
      const ahora = Date.now();
      const docs = Array.from({ length: volumen }, (_, i) => ({
        ownerId: i % 50 === 0 ? ownerId : ajenos[i % 50],
        flower: plantilla.flower,
        message: "",
        sender: { uid: null, name: MARCA, avatarId: "avatar-1" },
        receivedAt: new Date(ahora - Math.floor(Math.random() * 365 * 24 * 3600 * 1000)),
        isFavorite: Math.random() < 0.2,
        location: "inventory",
        createdAt: new Date(),
        updatedAt: new Date(),
      }));
      await Obsequio.collection.insertMany(docs);
    }
    const total = await Obsequio.countDocuments();
    console.log(`Documentos en la colección obsequios: ${total}`);

    titulo("ANTES: sin índices");
    const antes = {};
    for (const c of CASOS) antes[c.nombre] = await medir(c.consulta(ownerId));
    console.table(antes);

    titulo("DESPUÉS: con el índice de cada consulta");
    const despues = {};
    for (const c of CASOS) {
      const nombreIndice = await Obsequio.collection.createIndex(c.indice);
      console.log(`Índice creado para "${c.nombre}": ${nombreIndice}`);
      despues[c.nombre] = await medir(c.consulta(ownerId));
    }
    console.table(despues);
  } finally {
    await Obsequio.deleteMany({ "sender.name": MARCA });
    
    await Obsequio.syncIndexes();
  }
});
