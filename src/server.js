import "dotenv/config";
import mongoose from "mongoose";
import createApp from "./app.js";

async function startServer() {
  let app;

  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error("Falta configurar la variable de entorno MONGO_URI");
    }

    const port = Number(process.env.PORT ?? 3000);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error("La variable de entorno PORT debe ser un puerto válido");
    }

    app = createApp();
    app.addHook("onClose", async () => {
      await mongoose.disconnect();
    });

    await mongoose.connect(mongoUri);
    await app.listen({ host: "0.0.0.0", port });

    app.log.info({ port }, "Backend listo");

    const shutdown = async (signal) => {
      app.log.info({ signal }, "Cerrando backend");
      try {
        await app.close();
      } catch (error) {
        app.log.error({ err: error }, "No se pudo cerrar el backend correctamente");
        process.exitCode = 1;
      }
    };

    process.once("SIGINT", () => void shutdown("SIGINT"));
    process.once("SIGTERM", () => void shutdown("SIGTERM"));
  } catch (error) {
    if (app) {
      app.log.fatal({ err: error }, "No se pudo iniciar el backend");
      try {
        await app.close();
      } catch (closeError) {
        app.log.error({ err: closeError }, "No se pudo cerrar el backend correctamente");
      }
    } else {
      console.error("No se pudo iniciar el backend:", error);
    }
    process.exitCode = 1;
  }
}

void startServer();