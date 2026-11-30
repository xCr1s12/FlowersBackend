import { connectDB, disconnectDB } from "../connection.js";
import { User } from "../schema/index.js";

export const DEFAULT_USERNAME = "lucia.rios";
export const DEFAULT_PASSWORD = "Flor-Test-2026!";

export function arg(index, fallback) {
  return process.argv[index] ?? fallback;
}

export function titulo(texto) {
  console.log(`\n=== ${texto} ===`);
}

export function mostrar(valor) {
  console.dir(valor, { depth: null, colors: true });
}

export function fecha(valor) {
  return valor ? new Date(valor).toLocaleString("es-ES") : "";
}

export function fila(obsequio) {
  return {
    id: obsequio._id?.toString(),
    flor: obsequio.flower?.name?.es,
    recibido: fecha(obsequio.receivedAt),
    remitente: obsequio.sender?.name,
    mensaje: obsequio.message,
    ubicación: obsequio.location,
    favorito: obsequio.isFavorite,
  };
}

export async function obtenerUsuario(username = DEFAULT_USERNAME) {
  const user = await User.findOne({ usernameLower: username.toLowerCase() });
  if (!user) {
    throw new Error(`No se encontró el usuario "${username}". Ejecuta npm run seed.`);
  }
  return user;
}

export async function ejecutar(accion) {
  let conectado = false;
  try {
    await connectDB();
    conectado = true;
    await accion();
  } catch (error) {
    console.error("Error al ejecutar la query:", error);
    process.exitCode = 1;
  } finally {
    if (conectado) await disconnectDB();
  }
}
