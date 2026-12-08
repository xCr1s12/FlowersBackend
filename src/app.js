import Fastify from "fastify";
import jwt from "@fastify/jwt";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import keepsakeRoutes from "./routes/keepsake.routes.js";
import { HttpError } from "./utils/errors.js";

export function createApp() {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("Falta configurar la variable de entorno JWT_SECRET");
  }

  const app = Fastify({
    logger: process.env.NODE_ENV === "production"
      ? true
      : { transport: { target: "pino-pretty" } },
  });

  app.register(jwt, { secret: jwtSecret });
  app.decorate("authenticate", async (request) => {
    await request.jwtVerify();
  });

  app.get("/health", async () => ({ status: "ok" }));
  app.register(authRoutes, { prefix: "/auth" });
  app.register(userRoutes, { prefix: "/users" });
  app.register(keepsakeRoutes, { prefix: "/keepsakes" });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof HttpError) {
      request.log.warn(
        { code: error.code, statusCode: error.statusCode, details: error.details, url: request.url },
        error.message
      );
      return reply.code(error.statusCode).send({
        error: { code: error.code, message: error.message, details: error.details },
      });
    }

    if (error.statusCode && error.statusCode < 500) {
      request.log.warn({ err: error, url: request.url }, error.message);
      return reply.code(error.statusCode).send({
        error: { code: error.code ?? "BAD_REQUEST", message: error.message },
      });
    }

    request.log.error(
      { err: error, url: request.url, method: request.method },
      "Unhandled error"
    );

    const isDev = process.env.NODE_ENV !== "production";
    return reply.code(500).send({
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: isDev ? error.message : "Error interno del servidor",
        ...(isDev && { stack: error.stack }),
      },
    });
  });

  return app;
}

export default createApp;