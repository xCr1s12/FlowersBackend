import jwt from "@fastify/jwt";
import { UserRepository } from "../repositories/user.repository.js";
import { FloristRepository } from "../repositories/florist.repository.js";
import { forbidden, HttpError, unauthorized } from "../utils/errors.js";

export default function registerAuthMiddleware(app, jwtSecret) {
  app.register(jwt, { secret: jwtSecret });
  app.decorate("authenticate", async (request) => {
    await request.jwtVerify();

    const authUid = request.user?.authUid ?? request.user?.sub;
    if (request.user?.identity === "florist") {
      const florist = authUid ? await FloristRepository.findByUid(authUid) : null;
      if (!florist) throw unauthorized();
      request.authFlorist = florist;
    } else {
      const user = authUid ? await UserRepository.findByUid(authUid) : null;
      if (!user) throw unauthorized();
      request.authUser = user;
    }
  });

  app.decorate("requireFloristKeepsakePermission", async (request) => {
    const permission = request.authFlorist?.permissions;
    if (!["mid", "high"].includes(permission)) {
      throw forbidden("Se requiere rango mid o high para crear obsequios");
    }
  });

  app.decorate("requireAdmin", async (request) => {
    if (request.authUser?.role === "admin") return;
    if (request.authFlorist?.permissions === "high") return;
    throw forbidden("Se requiere rol admin o rango high de florería");
  });

  app.addHook("onRequest", async (request) => {
    if (request.routeOptions.config?.public) return;
    await app.authenticate(request);
  });
}

export function registerErrorHandler(app) {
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
}